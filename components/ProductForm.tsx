"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useState } from "react";
import { ArrowLeft, ImagePlus, Leaf, LoaderCircle, PackagePlus } from "lucide-react";
import { API_URL } from "@/lib/api";

type FormState = { name: string; price: string; description: string; image: string };
const initialForm: FormState = { name: "", price: "", description: "", image: "" };

export default function ProductForm() {
  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setMessage("La imagen no puede superar 4 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, image: String(reader.result) }));
    reader.readAsDataURL(file);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch(`${API_URL}/products`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "No fue posible crear el producto.");
      setForm(initialForm);
      setMessage("Producto creado correctamente.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Error inesperado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="dashboard-shell">
      <aside className="admin-sidebar">
        <Link href="/" className="brand"><Leaf size={28} /><span>Fruver</span></Link>
        <nav>
          <span className="nav-title">Administración</span>
          <Link href="/dashboard" className="nav-item active"><PackagePlus size={20} /> Crear producto</Link>
          <Link href="/" className="nav-item"><ArrowLeft size={20} /> Ver tienda</Link>
        </nav>
      </aside>

      <section className="dashboard-content">
        <div className="page-heading">
          <div><span className="eyebrow">Administración de productos</span><h1>Crear nuevo producto</h1></div>
          <Link href="/" className="secondary-button">Volver a la tienda</Link>
        </div>

        <form className="product-form" onSubmit={submit}>
          <div className="image-column">
            <label className="upload-box">
              {form.image ? <img src={form.image} alt="Vista previa" /> : <><ImagePlus size={42} /><strong>Sube la imagen del producto</strong><span>PNG, JPG o WEBP · máximo 4 MB</span></>}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleImage} />
            </label>
          </div>

          <div className="fields-column">
            <label>Nombre del producto<input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ejemplo: Aguacate Hass" /></label>
            <label>Precio<input required min="0.01" step="0.01" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" /></label>
            <label>Detalles adicionales<textarea rows={6} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe el producto..." /></label>
            {message && <p className={message.includes("correctamente") ? "form-message success" : "form-message error"}>{message}</p>}
            <button className="primary-button" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={20} /> Guardando...</> : "Crear producto"}</button>
          </div>
        </form>
      </section>
    </main>
  );
}
