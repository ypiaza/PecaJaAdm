import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();

    // 🔁 Escuta em tempo real para atualizações na tabela
    const channel = supabase
      .channel("orders-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "orders" },
        (payload) => {
          console.log("🟡 Mudança detectada:", payload);
          fetchOrders();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  async function fetchOrders() {
    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("❌ Erro ao carregar pedidos:", error.message);
    } else {
      // mantém apenas os pedidos ativos
      setOrders(data.filter((order) => order.status !== "finalizado"));
    }
    setLoading(false);
  }

  // substitua sua função updateStatus atual por esta
  async function updateStatus(order, newStatus) {
    try {
      console.log('Tentando atualizar:', order.id, '->', newStatus);

      if (newStatus === 'finalizado') {
        // primeiro atualiza (opcional), depois exclui — aqui vamos excluir diretamente
        const { data: deletedData, error: deleteError } = await supabase
          .from('orders')
          .delete()
          .eq('id', order.id)
          .select();

        if (deleteError) {
          console.error('Erro ao excluir pedido:', deleteError);
          alert('Erro ao excluir pedido: ' + (deleteError.message || JSON.stringify(deleteError)));
          return;
        }

        console.log('Pedido excluído do DB:', deletedData);
        // notificar cliente
        const msg = '✅ Seu pedido foi concluído! Obrigado pela preferência ❤️';
        const numeroCliente = (order.customer_phone || '').replace(/\D/g, '');
        if (numeroCliente) window.open(`https://wa.me/55${numeroCliente}?text=${encodeURIComponent(msg)}`, '_blank');

        // atualizar estado local removendo pedido
        setOrders(prev => prev.filter(o => o.id !== order.id));
        return;
      }

      // atualizações normais (preparando -> saiu_para_entrega)
      const { data: updatedData, error: updateError } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', order.id)
        .select();

      if (updateError) {
        console.error('Erro ao atualizar status no DB:', updateError);
        alert('Erro ao atualizar status: ' + (updateError.message || JSON.stringify(updateError)));
        return;
      }

      console.log('DB retornou (atualizado):', updatedData);

      // enviar mensagem automática pro cliente
      let msg = '';
      if (newStatus === 'preparando') msg = '🍳 Seu pedido está sendo preparado!';
      if (newStatus === 'saiu_para_entrega') msg = '🛵 Seu pedido saiu para entrega!';
      if (msg) {
        const numeroCliente = (order.customer_phone || '').replace(/\D/g, '');
        if (numeroCliente) window.open(`https://wa.me/55${numeroCliente}?text=${encodeURIComponent(msg)}`, '_blank');
      }

      // atualiza o estado local com o novo status (sem refazer fetch completo)
      setOrders(prev => prev.map(o => (o.id === order.id ? { ...o, status: newStatus } : o)));
    } catch (err) {
      console.error('Erro inesperado ao atualizar status:', err);
      alert('Erro inesperado: ' + (err.message || JSON.stringify(err)));
    }
  }


  return (
    <div className="w-full flex flex-col items-center justify-between bg-white rounded-xl">
      <h2 className="font-bold text-lg mb-4">📦 Pedidos em andamento</h2>

      {loading ? (
        <p>Carregando pedidos...</p>
      ) : orders.length === 0 ? (
        <p>Nenhum pedido ativo.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 overflow-y-scroll max-h-[50rem] w-full">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border p-4 bg-white transition-all duration-300 border-black/30 shadow-2xl rounded-2xl"
            >
              <div className="flex justify-between items-center mb-2">
                <strong className="text-lg">{order.customer_name}</strong>
                <span className="text-sm text-gray-500">
                  {new Date(order.created_at).toLocaleString("pt-BR")}
                </span>
              </div>

              <p>📞 {order.customer_phone}</p>
              <p>📍 {order.customer_address}</p>
              {order.obs && <p>📝 {order.obs}</p>}

              <div className="mt-3">
                <p className="font-semibold mb-1">Itens:</p>
                <ul className="list-disc pl-5">
                  {order.items.map((item, i) => (
                    <li key={i}>
                      {item.quantidade}x {item.name} — R$ {item.price}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="font-bold text-red-600 mt-3">
                💰 Total: R$ {Number(order.total).toFixed(2).replace(".", ",")}
              </p>

              <div className="mt-4 flex flex-col gap-2">
                <span
                  className={`px-3 py-1 rounded text-white w-fit capitalize ${order.status === "pendente"
                      ? "bg-yellow-500"
                      : order.status === "preparando"
                        ? "bg-blue-500"
                        : order.status === "saiu_para_entrega"
                          ? "bg-green-500"
                          : "bg-gray-500"
                    }`}
                >
                  {order.status}
                </span>

                {order.status === "pendente" && (
                  <button
                    onClick={() => updateStatus(order, "preparando")}
                    className="bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                  >
                    Marcar como preparando
                  </button>
                )}

                {order.status === "preparando" && (
                  <button
                    onClick={() => updateStatus(order, "saiu_para_entrega")}
                    className="bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
                  >
                    Marcar como saiu para entrega
                  </button>
                )}

                {order.status === "saiu_para_entrega" && (
                  <button
                    onClick={() => updateStatus(order, "finalizado")}
                    className="bg-gray-700 text-white px-3 py-1 rounded hover:bg-gray-800"
                  >
                    Concluir pedido
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
