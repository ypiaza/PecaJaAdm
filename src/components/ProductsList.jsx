import { useEffect, useState } from "react"
import { supabase } from "../supabaseClient"

export default function ProductsList() {
  const [products, setProducts] = useState([])

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")

      if (error) {
        console.error("Erro ao buscar produtos:", error.message)
      } else {
        setProducts(data)
      }
    }

    fetchProducts()
  }, [])

  return (
    <div>
      <div className="grid grid-cols-4 place-items-center gap-2 mt-15 mb-15 w-full p-2">
        {products.map((p) => (
          <div key={p.id} className='flex flex-col bg-white h-full w-full items-center justify-between border border-white/10 rounded-2xl p-3'>
            <img src={p.image_url} className='w-[8rem] h-[6rem] mb-3 rounded-2xl bg-center bg-cover' />

            <div className='flex flex-col items-center mb-3 justify-center'>
              <p className='font-bold text-center'>{p.name}</p>
              <span className='text-[0.7rem]' />
              {p.description}
              <span />
            </div>

            <div className='flex w-full justify-between items-center'>
              <p className='font-semibold'>
                R$ {p.price % 2 === 0 ? `${p.price},00` : `${p.price}0`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
