
import { useEffect, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import { Users, ShoppingBag, ChevronDown, ChevronUp } from "lucide-react";

type CustomerOrder = {
  id: string;
  tableNumber: string;
  items: {
    dishId: string;
    name: string;
    price: number;
    quantity: number;
  }[];
  total: number;
  status: string;
  createdAt: any;
};

type Customer = {
  tableNumber: string;
  orders: CustomerOrder[];
  totalOrders: number;
  totalAmount: number;
  lastOrder: any;
};

export default function CustomerManagement() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedTable, setExpandedTable] = useState<string | null>(null);

  useEffect(() => {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        setOrders(
          snapshot.docs.map((item) => ({
            id: item.id,
            ...item.data(),
          })) as CustomerOrder[]
        );
        setLoading(false);
      },
      (error) => {
        console.error("Mijozlarni yuklash xatosi:", error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const customerMap = new Map<string, Customer>();

  orders.forEach((order) => {
    const table = order.tableNumber;

    if (!customerMap.has(table)) {
      customerMap.set(table, {
        tableNumber: table,
        orders: [],
        totalOrders: 0,
        totalAmount: 0,
        lastOrder: order.createdAt,
      });
    }

    const customer = customerMap.get(table)!;

    customer.orders.push(order);
    customer.totalOrders += 1;

    if (order.status !== "cancelled") {
      customer.totalAmount += order.total;
    }
  });

  const customers = Array.from(customerMap.values());

  if (loading) {
    return <div className="customers-loading">Mijozlar yuklanmoqda...</div>;
  }

  return (
    <div className="customer-management">
      <div className="customer-management-heading">
        <div>
          <span>RESTAURANT MANAGEMENT</span>
          <h2>Mijozlar</h2>
          <p>Stollar bo‘yicha buyurtmalar tarixi.</p>
        </div>

        <div className="customers-count">
          <Users size={18} />
          {customers.length} ta stol
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="customers-empty">
          <Users size={36} />
          <h3>Hozircha mijozlar yo‘q</h3>
          <p>Buyurtmalar kelganda ular shu yerda ko‘rinadi.</p>
        </div>
      ) : (
        <div className="customers-list">
          {customers.map((customer) => (
            <article className="customer-card" key={customer.tableNumber}>
              <div className="customer-card-main">
                <div className="customer-table-icon">
                  <ShoppingBag size={22} />
                </div>

                <div className="customer-info">
                  <h3>{customer.tableNumber}-stol</h3>
                  <p>{customer.totalOrders} ta buyurtma</p>
                </div>

                <div className="customer-spending">
                  <span>Buyurtmalar jami qiymati</span>
                  <strong>
                    {customer.totalAmount.toLocaleString("uz-UZ")} so‘m
                  </strong>
                </div>

                <button
                  className="customer-expand"
                  onClick={() =>
                    setExpandedTable(
                      expandedTable === customer.tableNumber
                        ? null
                        : customer.tableNumber
                    )
                  }
                >
                  {expandedTable === customer.tableNumber ? (
                    <ChevronUp size={20} />
                  ) : (
                    <ChevronDown size={20} />
                  )}
                  Tarix
                </button>
              </div>

              {expandedTable === customer.tableNumber && (
                <div className="customer-history">
                  {customer.orders.map((order) => (
                    <div className="customer-history-order" key={order.id}>
                      <div className="customer-history-top">
                        <strong>
                          #{order.id.slice(0, 7).toUpperCase()}
                        </strong>
                        <span>
  {order.status === "new" && "Yangi"}
  {order.status === "preparing" && "Tayyorlanmoqda"}
  {order.status === "ready" && "Tayyor"}
  {order.status === "completed" && "Yakunlangan"}
  {order.status === "cancelled" && "Bekor qilingan"}
</span>
                      </div>

                      <p>
                        {order.createdAt?.toDate
                          ? order.createdAt.toDate().toLocaleString("uz-UZ")
                          : "Vaqt aniqlanmoqda"}
                      </p>

                      {order.items.map((item, index) => (
                        <div
                          className="customer-history-item"
                          key={`${item.dishId}-${index}`}
                        >
                          <span>{item.name} × {item.quantity}</span>
                          <strong>
                            {(item.price * item.quantity).toLocaleString("uz-UZ")} so‘m
                          </strong>
                        </div>
                      ))}

                      <div className="customer-history-total">
                        Jami: {order.total.toLocaleString("uz-UZ")} so‘m
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
