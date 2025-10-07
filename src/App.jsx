import React from 'react'
import ProductsList from './components/ProductsList'
import AdminAddProduct from './components/AdminAddProduct'
import Header from './components/Header'
import Menu from './components/Menu'
import AdminOrders from './components/AdminOrders'

const App = () => {
  return (
    <div className='flex items-center justify-between h-screen bg-black'>
      <Header />
      <div className='w-full h-full '>
        <AdminAddProduct />
        <AdminOrders />
      </div>
      <Menu />
    </div>
  )
}

export default App
