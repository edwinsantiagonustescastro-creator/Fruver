"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Leaf, Menu, Minus, Plus, Settings, ShoppingCart, Trash2, X } from "lucide-react";
import { API_URL, Product } from "@/lib/api";

type CartItem = Product & { quantity: number };

export default function Store() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/products`, { cache: "no-store" });
      if (!response.ok) throw new Error("No fue posible cargar los productos.");
      setProducts(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadProducts(); }, [loadProducts]);
  useEffect(() => {
    const saved = localStorage.getItem("fruver-cart");
    if (saved) setCart(JSON.parse(saved));
  }, []);
  useEffect(() => { localStorage.setItem("fruver-cart", JSON.stringify(cart)); }, [cart]);

  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0), [cart]);

  function add(product: Product) {
    setCart((current) => {
      const found = current.find((item) => item.id === product.id);
      return found ? current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { ...product, quantity: 1 }];
    });
    setCartOpen(true);
  }

  function changeQuantity(id: number, difference: number) {
    setCart((current) => current.map((item) => item.id === id ? { ...item, quantity: Math.max(1, item.quantity + difference) } : item));
  }

  function remove(id: number) { setCart((current) => current.filter((item) => item.id !== id)); }

  return (
    <main className="store-shell">
      <header className="store-header">
        <Link href="/" className="brand"><Leaf size={30} /><span>Fruver</span></Link>
        <nav><Link href="/dashboard"><Settings size={18} /> Administrar</Link><button onClick={() => setCartOpen(true)}><ShoppingCart size={20} /> Mi carrito <b>{count}</b></button></nav>
      </header>

      <section className="hero"><span>Fresco, fácil y rápido</span><h1>Productos frescos para tu hogar</h1><p>Selecciona tus frutas y verduras favoritas y agrégalas al carrito.</p></section>

      <section className="catalog-section">
        <div className="section-heading"><div><span className="eyebrow">Nuestro catálogo</span><h2>Lista de productos</h2></div><button className="mobile-cart" onClick={() => setCartOpen(true)}><Menu size={20} /> Carrito</button></div>
        {loading && <div className="status-card">Cargando productos...</div>}
        {error && <div className="status-card error">{error} Verifica que el backend esté ejecutándose.</div>}
        {!loading && !error && products.length === 0 && <div className="empty-state"><Leaf size={48} /><h3>Aún no hay productos</h3><p>Entra al panel de administración para crear el primero.</p><Link className="primary-button" href="/dashboard">Crear producto</Link></div>}
        <div className="product-grid">
          {products.map((product) => (
            <article className="product-card" key={product.id}>
              <div className="product-image">{product.image ? <img src={product.image} alt={product.name} /> : <Leaf size={56} />}</div>
              <div className="product-info"><h3>{product.name}</h3><p>{product.description || "Producto fresco seleccionado para ti."}</p><strong>${Number(product.price).toLocaleString("es-CO")}</strong><button onClick={() => add(product)}><ShoppingCart size={18} /> Agregar al carrito</button></div>
            </article>
          ))}
        </div>
      </section>

      {cartOpen && <button className="cart-backdrop" aria-label="Cerrar carrito" onClick={() => setCartOpen(false)} />}
      <aside className={`cart-panel ${cartOpen ? "open" : ""}`}>
        <div className="cart-header"><div><ShoppingCart size={22} /><h2>Mi carrito ({count})</h2></div><button aria-label="Cerrar" onClick={() => setCartOpen(false)}><X /></button></div>
        <div className="cart-items">
          {cart.length === 0 && <div className="cart-empty"><ShoppingCart size={44} /><p>Tu carrito está vacío.</p></div>}
          {cart.map((item) => <div className="cart-item" key={item.id}>
            <div className="cart-thumb">{item.image ? <img src={item.image} alt={item.name} /> : <Leaf />}</div>
            <div className="cart-details"><strong>{item.name}</strong><div className="quantity"><button onClick={() => changeQuantity(item.id, -1)}><Minus size={15} /></button><span>{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)}><Plus size={15} /></button></div></div>
            <div className="cart-price"><button onClick={() => remove(item.id)}><Trash2 size={18} /></button><strong>${(Number(item.price) * item.quantity).toLocaleString("es-CO")}</strong></div>
          </div>)}
        </div>
        <div className="cart-footer"><div><span>Subtotal</span><strong>${subtotal.toLocaleString("es-CO")}</strong></div><button disabled={!cart.length}>Finalizar compra</button></div>
      </aside>
    </main>
  );
}
