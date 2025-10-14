import AdminAddProduct from './components/AdminAddProduct'
import Header from './components/Header'
import AdminOrders from './components/AdminOrders'
import { useState } from 'react'

const App = () => {

  const [open, setOpen] = useState('pedidos')

  const toggleModal = (name) => {
    setOpen(prev => (prev === name ? null : name))
  }

  return (
    <div className='flex items-center justify-between h-screen bg-black'>
      <Header />
      
      
      <div className='p-4 rounded-xl w-full h-full flex items-center justify-center bg-white'>
        {open === 'produtos' && <AdminAddProduct />}
        {open === 'pedidos' && <AdminOrders />}
        {open === 'faturamento' && <div className='text-white p-4'>Faturamento aqui</div>}
      </div>



      <div className='fixed w-full bottom-0 flex items-center justify-center p-4 bg-black'>
        <ul className='text-white flex items-center justify-evenly w-full'>
          <li onClick={() => toggleModal('pedidos')} className='font-bold cursor-pointer'>Pedidos</li>
          <li onClick={() => toggleModal('produtos')} className='font-bold cursor-pointer'>Produtos</li>
          <li onClick={() => toggleModal('faturamento')} className='font-bold cursor-pointer'>Faturamento</li>
        </ul>
      </div>
    </div>
  )
}

export default App
