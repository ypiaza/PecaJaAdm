import { useState, useEffect } from "react"
import { supabase } from "../supabaseClient"

export default function AdminAddProduct() {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [price, setPrice] = useState("")
  const [imageFile, setImageFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [products, setProducts] = useState([])
  const [editingId, setEditingId] = useState(null) // produto em edição
  const [loadingList, setLoadingList] = useState(false) // loading da lista

  // 🔹 Carregar produtos ao abrir
  useEffect(() => {
    fetchProducts()
  }, [])

  async function fetchProducts() {
    setLoadingList(true)
    const { data, error } = await supabase.from("products").select("*")
    if (!error) setProducts(data)
    setLoadingList(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)

    let imageUrl = null

    // 🔹 Upload da imagem (se houver)
    if (imageFile) {
      const fileName = `${Date.now()}-${imageFile.name}`
      const { error: uploadError } = await supabase
        .storage
        .from("product-images")
        .upload(fileName, imageFile)

      if (uploadError) {
        console.error("Erro ao enviar imagem:", uploadError.message)
        setLoading(false)
        return
      }

      // 🔹 Pegar URL pública
      const { data: publicUrl } = supabase
        .storage
        .from("product-images")
        .getPublicUrl(fileName)

      imageUrl = publicUrl.publicUrl
    }

    if (editingId) {
      // 🔹 Atualizar produto
      const { error } = await supabase
        .from("products")
        .update({
          name,
          description,
          price,
          ...(imageUrl && { image_url: imageUrl }) // só troca se tiver nova
        })
        .eq("id", editingId)

      if (!error) {
        setEditingId(null)
        resetForm()
        fetchProducts()
      }
    } else {
      // 🔹 Inserir novo produto
      const { error } = await supabase
        .from("products")
        .insert([
          {
            name,
            description,
            price,
            image_url: imageUrl,
            restaurant_id: "7aba83b3-d260-4dca-8f81-3e8db7103b42"
          }
        ])

      if (!error) {
        resetForm()
        fetchProducts()
      }
    }

    setLoading(false)
  }

  async function handleDelete(id) {
    setLoading(true)
    const { error } = await supabase.from("products").delete().eq("id", id)
    if (!error) fetchProducts()
    setLoading(false)
  }

  function handleEdit(product) {
    setEditingId(product.id)
    setName(product.name)
    setDescription(product.description)
    setPrice(product.price)
    setImageFile(null)
  }

  function resetForm() {
    setName("")
    setDescription("")
    setPrice("")
    setImageFile(null)
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-screen bg-white w-full items-center justify-center p-2 place-content-center rounded-xl">
      {/* Formulário */}
      <div className="w-full border h-full border-black/30 shadow-2xl rounded-2xl flex items-center justify-center p-2">
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 w-full max-w-xl ">
          <h2 className="font-bold text-xl text-center mb-5">
            {editingId ? "✏️ Editar Produto" : "➕ Adicionar Produto"}
          </h2>

          <input
            type="text"
            placeholder="Nome"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="border p-2 rounded w-full"
          />
          <textarea
            placeholder="Descrição"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="border p-2 rounded w-full"
          />
          <input
            type="number"
            placeholder="Preço"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
            className="border p-2 rounded w-full"
          />
          <div className="grid grid-cols-2 items-center justify-center border rounded pl-2 bg-black text-white">
            <p>Escolha uma foto</p>
            <input
              className="border p-2 rounded w-full bg-white text-black"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-green-600 text-white py-2 rounded hover:bg-green-700 disabled:opacity-50 mt-2"
          >
            {loading ? "Salvando..." : editingId ? "Atualizar" : "Adicionar"}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm} 
              className="bg-gray-400 text-white py-2 rounded hover:bg-gray-500"
            >
              Cancelar Edição
            </button>
          )}
        </form>
      </div>

      {/* Lista de produtos */}
      <div className="w-full flex flex-col items-center justify-center border border-black/30 shadow-2xl rounded-2xl p-2">
        <h2 className="font-bold text-lg mb-4 mt-6">📦 Produtos cadastrados</h2>
        <div className="overflow-y-scroll max-h-80 p-2 place-items-center w-full">
          {loadingList ? (
            <div className="w-15 h-15 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin"></div>
          ) : products.length === 0 ? (
            <p>Nenhum produto cadastrado.</p>
          ) : (
            <ul className="gap-2 grid grid-cols-2 w-full">
              {products.map((p) => (
                <li
                  key={p.id}
                  className="flex flex-col items-center justify-between border p-2 rounded"
                >
                  <div>
                    <img src={p.image_url} className="w-full h-15" />
                  </div>
                  <div>
                    <strong>{p.name}</strong> - R$ {p.price}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="text-white rounded bg-black px-2 py-1 cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-white rounded bg-red-600 px-2 py-1 cursor-pointer"
                    >
                      {loading ? (
                        <div className="w-5 h-5 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin"></div>
                      ) : "Excluir"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}
