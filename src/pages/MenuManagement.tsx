
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
  doc,
  addDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  UtensilsCrossed,
  X,
  Save,
} from "lucide-react";

type Dish = {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  description: string;
  image: string;
  available: boolean;
  order: number;
};

type Category = {
  id: string;
  name: string;
  order: number;
};

const emptyForm = {
  name: "",
  categoryId: "",
  price: "",
  description: "",
  image: "",
  available: true,
};

export default function MenuManagement() {
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const q = query(
      collection(db, "dishes"),
      orderBy("order", "asc")
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded = snapshot.docs.map((item) => ({
          id: item.id,
          name: item.data().name || "",
          categoryId: item.data().categoryId || "",
          price: Number(item.data().price) || 0,
          description: item.data().description || "",
          image: item.data().image || "",
          available: item.data().available ?? true,
          order: Number(item.data().order) || 0,
        }));

        setDishes(loaded);
        setLoading(false);
        setError("");
      },
      (err) => {
        console.error(err);
        setError("Taomlarni yuklashda xatolik yuz berdi.");
        setLoading(false);
      }
    );

    const unsubscribeCategories = onSnapshot(
      collection(db, "categories"),
      (snapshot) => {
        const loaded = snapshot.docs
          .map((item) => ({
            id: item.id,
            name: item.data().name || "",
            order: Number(item.data().order) || 999,
          }))
          .filter((item) => item.name)
          .sort((a, b) => a.order - b.order);

        setCategories(loaded);
      }
    );

    return () => {
      unsubscribe();
      unsubscribeCategories();
    };
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id || "",
    });
    setShowForm(true);
  };

  const openEditForm = (dish: Dish) => {
    setEditingId(dish.id);
    setForm({
      name: dish.name,
      categoryId: dish.categoryId,
      price: String(dish.price),
      description: dish.description,
      image: dish.image,
      available: dish.available,
    });
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim() || !form.categoryId || !form.price) {
      alert("Barcha majburiy maydonlarni to‘ldiring.");
      return;
    }

    const price = Number(form.price);

    if (!Number.isFinite(price) || price <= 0) {
      alert("Narxni to‘g‘ri kiriting.");
      return;
    }

    setSaving(true);

    const dishData = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      price,
      description: form.description.trim(),
      image: form.image.trim(),
      available: form.available,
    };

    try {
      if (editingId) {
        await updateDoc(doc(db, "dishes", editingId), dishData);
      } else {
        await addDoc(collection(db, "dishes"), {
          ...dishData,
          order: dishes.length + 1,
        });
      }

      closeForm();
    } catch (err) {
      console.error(err);
      alert("Saqlashda xatolik yuz berdi. Qayta urinib ko‘ring.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Ushbu taomni o‘chirishni xohlaysizmi?"
    );

    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "dishes", id));
    } catch (err) {
      console.error(err);
      alert("Taomni o‘chirishda xatolik yuz berdi.");
    }
  };

  const filteredDishes = dishes.filter((dish) =>
    dish.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="menu-management">
      <div className="menu-management-heading">
        <div>
          <h2>Menyu boshqaruvi</h2>
          <p>Restoran taomlarini boshqaring</p>
        </div>

        <button
          className="menu-add-button"
          type="button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Taom qo‘shish
        </button>
      </div>

      <div className="menu-management-toolbar">
        <div className="menu-management-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Taom nomini qidirish..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <span>{dishes.length} ta taom</span>
      </div>

      {loading ? (
        <div className="menu-management-empty">
          Taomlar yuklanmoqda...
        </div>
      ) : error ? (
        <div className="menu-management-empty">{error}</div>
      ) : filteredDishes.length === 0 ? (
        <div className="menu-management-empty">
          <UtensilsCrossed size={30} />
          <strong>Taomlar topilmadi</strong>
          <p>Yangi taom qo‘shish tugmasidan foydalaning.</p>
        </div>
      ) : (
        <div className="menu-management-list">
          {filteredDishes.map((dish) => (
            <article className="menu-management-item" key={dish.id}>
              <div className="menu-management-image">
                {dish.image ? (
                  <img src={dish.image} alt={dish.name} />
                ) : (
                  <UtensilsCrossed size={25} />
                )}
              </div>

              <div className="menu-management-info">
                <h3>{dish.name}</h3>
                <p>{dish.description || "Tavsif kiritilmagan"}</p>
                <strong>
                  {dish.price.toLocaleString("uz-UZ")} so‘m
                </strong>
              </div>

              <div className="menu-management-actions">
                <span
                  className={
                    dish.available
                      ? "menu-availability available"
                      : "menu-availability unavailable"
                  }
                >
                  {dish.available ? "Mavjud" : "Mavjud emas"}
                </span>

                <button
                  type="button"
                  title="Tahrirlash"
                  onClick={() => openEditForm(dish)}
                >
                  <Pencil size={17} />
                </button>

                <button
                  type="button"
                  title="O‘chirish"
                  onClick={() => handleDelete(dish.id)}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {showForm && (
        <div className="menu-form-overlay">
          <form className="menu-dish-form" onSubmit={handleSave}>
            <div className="menu-form-heading">
              <div>
                <span>VELORA MENYU</span>
                <h2>{editingId ? "Taomni tahrirlash" : "Yangi taom"}</h2>
              </div>

              <button
                type="button"
                className="menu-form-close"
                onClick={closeForm}
              >
                <X size={21} />
              </button>
            </div>

            <label>
              Taom nomi *
              <input
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Masalan: Mol go‘shti steyki"
                required
              />
            </label>

            <label>
              Kategoriya *
              <select
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value })
                }
                required
              >
                <option value="">Kategoriyani tanlang</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Narxi (so‘m) *
              <input
                type="number"
                min="1"
                value={form.price}
                onChange={(e) =>
                  setForm({ ...form, price: e.target.value })
                }
                placeholder="185000"
                required
              />
            </label>

            <label>
              Taom haqida
              <textarea
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Taom tarkibi va tavsifi..."
                rows={3}
              />
            </label>

            <label>
              Rasm havolasi
              <input
                type="url"
                value={form.image}
                onChange={(e) =>
                  setForm({ ...form, image: e.target.value })
                }
                placeholder="https://..."
              />
            </label>

            <label className="menu-form-checkbox">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) =>
                  setForm({ ...form, available: e.target.checked })
                }
              />
              Hozir sotuvda mavjud
            </label>

            <div className="menu-form-buttons">
              <button
                type="button"
                className="menu-form-cancel"
                onClick={closeForm}
              >
                Bekor qilish
              </button>

              <button
                type="submit"
                className="menu-form-save"
                disabled={saving}
              >
                <Save size={17} />
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
