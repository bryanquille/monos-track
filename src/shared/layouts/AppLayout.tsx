import { Outlet } from "@tanstack/react-router"
import Footer from "../components/Footer"
import Header from "../components/header/Header"

function AppLayout() {
  return (
    <>
      <Header />
      <main className="flex w-full flex-1 flex-col">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}

export default AppLayout
