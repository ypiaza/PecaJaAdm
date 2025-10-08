import AdminAddProduct from './components/AdminAddProduct'
import Header from './components/Header'
import AdminOrders from './components/AdminOrders'
import { useState } from 'react'

const App = () => {

  const [open, setOpen] = useState(false)

  return (
    <div className='flex items-center justify-between h-screen bg-black'>
      <Header />
      <div className='w-full h-full '>
        <AdminAddProduct className={``} />
        <AdminOrders />
      </div>
      <div className='fixed w-full bottom-0 flex items-center justify-center p-4 bg-black'>
        <ul className='text-white flex items-center justify-evenly w-full'>
          <li onClick={() => setOpen(true)} className='font-bold cursor-pointer'>Pedidos</li>
          <li onClick={() => setOpen(true)} className='font-bold cursor-pointer'>Produtos</li>
          <li onClick={() => setOpen(true)} className='font-bold cursor-pointer'>Recebimentos</li>
        </ul>
      </div>
    </div>
  )
}

export default App
