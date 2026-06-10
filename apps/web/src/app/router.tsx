import { Routes, Route, Navigate } from "react-router-dom"
import { Layout } from "../components/layout/Layout"
import { Perfil } from "../pages/perfil/Perfil"
import { Mapa } from "../pages/mapa/Mapa"
import { Status } from "../pages/status/Status"
import { Loja } from "../pages/loja/Loja"

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/perfil" replace />} />
        <Route path="perfil" element={<Perfil />} />
        <Route path="mapa" element={<Mapa />} />
        <Route path="status" element={<Status />} />
        <Route path="loja" element={<Loja />} />
      </Route>
      <Route path="*" element={<Navigate to="/perfil" replace />} />
    </Routes>
  )
}
