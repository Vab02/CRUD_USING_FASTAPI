import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000/";
const EMPTY = { id: "", name: "", desc: "", price: "", quantity: "" };

export default function App() {
  //1.Remember
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);

  //2.Fetch
  useEffect(() => {
    fetch(API + "products")
      .then((res) => res.json())
      .then((data) => setProducts(data))
      .catch(() => alert("Could not load products. Is FastAPI running?"));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(product) {
    setForm(product);
    setEditId(product.id);
  }

  function cancelEdit() {
    setForm(EMPTY);
    setEditId(null);
  }

  function saveProduct(e) {
    e.preventDefault();
    const editing = editId !== null;
    const url = editing ? API + "product/" + editId : API + "product";

    fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    })
      .then(async (res) => {
        if (!res.ok) {
          const data = await res.json();
          throw new Error(typeof data.detail === "string" ? data.detail : "Could not save");
        }
        window.location.reload();
      })
      .catch((error) => alert(error.message));
  }

  function deleteProduct(id) {
    if (!window.confirm("Delete this product?")) return;

    fetch(API + "product/" + id, { method: "DELETE" })
      .then((res) => {
        if (!res.ok) throw new Error("Could not delete");
        setProducts(products.filter((p) => p.id !== id));
        if (editId === id) cancelEdit();
      })
      .catch((error) => alert(error.message));
  }

  // Small helper so each input is one line
  function field(name, label, extra) {
    return (
      <label>
        {label}
        <input name={name} value={form[name]} onChange={handleChange} required {...extra} />
      </label>
    );
  }

  //3.Display
  return (
    <>
      <header>
        <h1>Products</h1>
        <p>{products.length} items</p>
      </header>

      <main>
        <form onSubmit={saveProduct}>
          <h2>{editId === null ? "Add product" : "Edit product"}</h2>
          {field("id", "ID", { type: "number", disabled: editId !== null })}
          {field("name", "Name")}
          {field("desc", "Description")}
          {field("price", "Price ($)", { type: "number", step: "0.01", min: 0 })}
          {field("quantity", "Quantity", { type: "number", step: 1, min: 0 })}
          <button className="primary">{editId === null ? "Add" : "Update"}</button>
          {editId !== null && (
            <button type="button" onClick={cancelEdit}>Cancel</button>
          )}
        </form>

        <section>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Product</th>
                  <th className="num">Price</th>
                  <th className="num">Qty</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className={editId === p.id ? "editing" : ""}>
                    <td>{p.id}</td>
                    <td>
                      <strong>{p.name}</strong>
                      <small>{p.desc}</small>
                    </td>
                    <td className="num">${p.price}</td>
                    <td className="num">{p.quantity}</td>
                    <td className="actions">
                      <button onClick={() => startEdit(p)}>Edit</button>
                      <button className="danger" onClick={() => deleteProduct(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {products.length === 0 && <p className="empty">No products yet. Add one using the form.</p>}
        </section>
      </main>
    </>
  );
}