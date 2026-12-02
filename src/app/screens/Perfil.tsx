import { useState, type FormEvent, type ReactNode } from 'react'
import { IconBank, IconCard, IconCheck, IconStar, IconUser } from '../../components/Icons'
import { AssumptionNote, Button, ExampleTag } from '../../components/ui'
import { EXAMPLE_MEMBERSHIP_MONTHLY, formatRD } from '../../data/towers'
import { useStore } from '../store'
import type { Nav } from '../types'
import { Card, Label, ScreenHeader } from './shared'
import { formatoCedula } from './Suscripcion'

type Editando = 'datos' | 'tarjeta' | null

const soloDigitos = (v: string) => v.replace(/\D/g, '')
const formatoTarjeta = (v: string) => soloDigitos(v).slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 ')
const formatoVence = (v: string) => {
  const d = soloDigitos(v).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
}
const formatoTelefono = (v: string) => {
  const d = soloDigitos(v).slice(0, 10)
  if (d.length <= 3) return d
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`
}

export function Perfil({ nav }: { nav: Nav }) {
  const s = useStore()
  const [editando, setEditando] = useState<Editando>(null)

  if (!s.cuenta) {
    return (
      <div>
        <ScreenHeader title="Perfil" />
        <div className="space-y-3 px-4 pb-6 pt-3">
          <Card className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-soft text-brand-dark">
              <IconUser className="h-6 w-6" />
            </span>
            <p className="mt-3 font-display text-xl font-semibold">Todavía no tienes cuenta</p>
            <p className="mt-1 text-sm text-muted">
              La cuenta se crea al contratar la suscripción de ParkLink. Con ella entras a las torres desde cualquier
              teléfono y cambias tu tarjeta cuando quieras.
            </p>
            <Button className="mt-4 w-full" onClick={() => nav.tab('membership')}>
              Ver las membresías
            </Button>
          </Card>
          <p className="px-1 text-xs text-muted">
            Si entras con el beneficio de tu banco no hace falta cuenta de ParkLink: tus datos los tiene el banco.
          </p>
        </div>
      </div>
    )
  }

  if (editando === 'datos') return <EditarDatos onListo={() => setEditando(null)} />
  if (editando === 'tarjeta') return <EditarTarjeta onListo={() => setEditando(null)} />

  const c = s.cuenta
  const m = s.membership
  return (
    <div>
      <ScreenHeader title="Perfil" />
      <div className="space-y-3 px-4 pb-6 pt-3">
        <div className="flex items-center gap-3 rounded-panel border border-line bg-white p-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-soft text-brand-dark">
            <IconUser className="h-6 w-6" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-xl font-semibold leading-tight">{c.nombre}</p>
            <p className="truncate text-sm text-muted">{c.correo}</p>
          </div>
        </div>

        <Card className="!p-0">
          <div className="flex items-center justify-between px-4 pt-3">
            <Label as="h3">Tus datos</Label>
            <ExampleTag>Datos simulados</ExampleTag>
          </div>
          <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
            <Fila k="Nombre" v={c.nombre} />
            <Fila k="Cédula" v={c.cedula} />
            <Fila k="Correo" v={c.correo} />
            <Fila k="Teléfono" v={c.telefono} />
          </dl>
          <div className="p-4">
            <Button variant="outline" className="w-full" onClick={() => setEditando('datos')}>
              Cambiar mis datos
            </Button>
          </div>
        </Card>

        <Card className="!p-0">
          <div className="flex items-center justify-between px-4 pt-3">
            <Label as="h3">Pago</Label>
            <IconCard className="h-5 w-5 text-muted" />
          </div>
          {s.pago ? (
            <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
              <Fila k="Tarjeta" v={`Terminada en ${s.pago.last4}`} />
              <Fila k="Titular" v={s.pago.titular} />
              <Fila k="Vence" v={s.pago.vence} />
            </dl>
          ) : (
            <p className="border-y border-line px-4 py-3 text-sm text-muted">No tienes una tarjeta guardada.</p>
          )}
          <div className="p-4">
            <Button variant="outline" className="w-full" onClick={() => setEditando('tarjeta')}>
              {s.pago ? 'Cambiar mi tarjeta' : 'Agregar una tarjeta'}
            </Button>
          </div>
        </Card>

        <Card className="!p-0">
          <div className="flex items-center justify-between px-4 pt-3">
            <Label as="h3">Membresía</Label>
            {m?.kind === 'bank' ? <IconBank className="h-5 w-5 text-muted" /> : <IconStar className="h-5 w-5 text-muted" />}
          </div>
          {m ? (
            <>
              <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
                <Fila k="Plan" v={m.kind === 'bank' ? `Con ${m.bank}` : 'Suscripción ParkLink'} />
                <Fila k="Costo" v={m.kind === 'bank' ? 'Lo cubre tu banco' : `${formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)} al mes`} />
                <Fila k="Estado" v="Activa (simulado)" />
              </dl>
              <div className="p-4">
                <Button variant="ghost" className="w-full" onClick={() => s.setMembership(null)}>
                  Cancelar la membresía
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="border-y border-line px-4 py-3 text-sm text-muted">No tienes membresía activa.</p>
              <div className="p-4">
                <Button className="w-full" onClick={() => nav.tab('membership')}>
                  Ver las membresías
                </Button>
              </div>
            </>
          )}
        </Card>

        <AssumptionNote>
          Cancelar la membresía no borra la cuenta. Las condiciones de cancelación y de devolución están por definir.
        </AssumptionNote>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            s.setMembership(null)
            s.setPago(null)
            s.setCuenta(null)
            nav.home()
          }}
        >
          Cerrar sesión y borrar mi cuenta
        </Button>
      </div>
    </div>
  )
}

function EditarDatos({ onListo }: { onListo: () => void }) {
  const s = useStore()
  const c = s.cuenta!
  const [nombre, setNombre] = useState(c.nombre)
  const [cedula, setCedula] = useState(c.cedula)
  const [correo, setCorreo] = useState(c.correo)
  const [telefono, setTelefono] = useState(c.telefono)
  const [intento, setIntento] = useState(false)

  const errores = {
    nombre: nombre.trim().length < 3 ? 'Escribe tu nombre y apellido.' : '',
    cedula: soloDigitos(cedula).length !== 11 ? 'La cédula lleva 11 dígitos.' : '',
    correo: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) ? 'Escribe un correo válido.' : '',
    telefono: soloDigitos(telefono).length !== 10 ? 'El teléfono lleva 10 dígitos.' : '',
  }
  const valido = Object.values(errores).every((e) => !e)
  const err = (k: keyof typeof errores) => (intento && errores[k] ? errores[k] : '')

  function enviar(e: FormEvent) {
    e.preventDefault()
    setIntento(true)
    if (!valido) return
    s.setCuenta({ nombre: nombre.trim(), cedula, correo: correo.trim(), telefono })
    onListo()
  }

  return (
    <form onSubmit={enviar} noValidate className="flex min-h-full flex-col">
      <ScreenHeader title="Cambiar mis datos" onBack={onListo} />
      <div className="flex-1 space-y-3 px-4 pb-4 pt-3">
        <Card>
          <div className="space-y-3">
            <Campo id="p-nombre" label="Nombre y apellido" error={err('nombre')}>
              <input id="p-nombre" autoComplete="off" value={nombre} onChange={(e) => setNombre(e.target.value)} className={input(!!err('nombre'))} aria-invalid={!!err('nombre')} />
            </Campo>
            <Campo id="p-cedula" label="Cédula" error={err('cedula')}>
              <input id="p-cedula" inputMode="numeric" autoComplete="off" value={cedula} onChange={(e) => setCedula(formatoCedula(e.target.value))} placeholder="000-0000000-0" className={`${input(!!err('cedula'))} tabular-nums`} aria-invalid={!!err('cedula')} />
            </Campo>
            <Campo id="p-correo" label="Correo" error={err('correo')}>
              <input id="p-correo" type="email" inputMode="email" autoComplete="off" value={correo} onChange={(e) => setCorreo(e.target.value)} className={input(!!err('correo'))} aria-invalid={!!err('correo')} />
            </Campo>
            <Campo id="p-tel" label="Teléfono" error={err('telefono')}>
              <input id="p-tel" inputMode="numeric" autoComplete="off" value={telefono} onChange={(e) => setTelefono(formatoTelefono(e.target.value))} className={`${input(!!err('telefono'))} tabular-nums`} aria-invalid={!!err('telefono')} />
            </Campo>
          </div>
          <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
            Datos simulados. Es un mockup: no escribas datos reales, nada se envía ni se guarda.
          </p>
        </Card>
      </div>
      <div className="sticky bottom-0 z-10 border-t border-line bg-white px-4 pb-4 pt-3">
        {intento && !valido && (
          <p className="mb-2 text-xs font-medium text-warn-ink" role="alert">
            Revisa los datos marcados.
          </p>
        )}
        <Button type="submit" className="w-full">
          Guardar cambios
        </Button>
      </div>
    </form>
  )
}

function EditarTarjeta({ onListo }: { onListo: () => void }) {
  const s = useStore()
  const [titular, setTitular] = useState(s.pago?.titular ?? s.cuenta?.nombre ?? '')
  const [numero, setNumero] = useState('')
  const [vence, setVence] = useState(s.pago?.vence ?? '')
  const [cvv, setCvv] = useState('')
  const [intento, setIntento] = useState(false)

  const errores = {
    titular: titular.trim().length < 3 ? 'Escribe el nombre como aparece en la tarjeta.' : '',
    numero: soloDigitos(numero).length !== 16 ? 'La tarjeta debe tener 16 dígitos.' : '',
    vence: !/^(0[1-9]|1[0-2])\/\d{2}$/.test(vence) ? 'Usa el formato MM/AA.' : '',
    cvv: !/^\d{3}$/.test(cvv) ? 'Son 3 dígitos.' : '',
  }
  const valido = Object.values(errores).every((e) => !e)
  const err = (k: keyof typeof errores) => (intento && errores[k] ? errores[k] : '')

  function enviar(e: FormEvent) {
    e.preventDefault()
    setIntento(true)
    if (!valido) return
    s.setPago({ titular: titular.trim(), last4: soloDigitos(numero).slice(-4), vence })
    onListo()
  }

  return (
    <form onSubmit={enviar} noValidate className="flex min-h-full flex-col">
      <ScreenHeader title={s.pago ? 'Cambiar mi tarjeta' : 'Agregar una tarjeta'} onBack={onListo} />
      <div className="flex-1 space-y-3 px-4 pb-4 pt-3">
        {s.pago && (
          <p className="flex items-center gap-2 rounded-r-control border-l-[3px] border-line bg-surface px-3 py-2.5 text-sm">
            <IconCheck className="h-4 w-4 shrink-0 text-muted" />
            Ahora se cobra a la tarjeta terminada en {s.pago.last4}. La nueva la reemplaza.
          </p>
        )}
        <Card>
          <div className="space-y-3">
            <Campo id="pt-nombre" label="Nombre en la tarjeta" error={err('titular')}>
              <input id="pt-nombre" autoComplete="off" value={titular} onChange={(e) => setTitular(e.target.value)} className={input(!!err('titular'))} aria-invalid={!!err('titular')} />
            </Campo>
            <Campo id="pt-num" label="Número de tarjeta" error={err('numero')}>
              <input id="pt-num" inputMode="numeric" autoComplete="off" value={numero} onChange={(e) => setNumero(formatoTarjeta(e.target.value))} placeholder="0000 0000 0000 0000" className={`${input(!!err('numero'))} tabular-nums`} aria-invalid={!!err('numero')} />
            </Campo>
            <div className="grid grid-cols-2 gap-3">
              <Campo id="pt-vence" label="Vence" error={err('vence')}>
                <input id="pt-vence" inputMode="numeric" autoComplete="off" value={vence} onChange={(e) => setVence(formatoVence(e.target.value))} placeholder="MM/AA" className={`${input(!!err('vence'))} tabular-nums`} aria-invalid={!!err('vence')} />
              </Campo>
              <Campo id="pt-cvv" label="CVV" error={err('cvv')}>
                <input id="pt-cvv" inputMode="numeric" autoComplete="off" value={cvv} onChange={(e) => setCvv(soloDigitos(e.target.value).slice(0, 3))} placeholder="000" className={`${input(!!err('cvv'))} tabular-nums`} aria-invalid={!!err('cvv')} />
              </Campo>
            </div>
          </div>
          <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
            Pago simulado. Es un mockup: no escribas datos reales, no se cobra nada y la tarjeta no se guarda.
          </p>
        </Card>
      </div>
      <div className="sticky bottom-0 z-10 border-t border-line bg-white px-4 pb-4 pt-3">
        {intento && !valido && (
          <p className="mb-2 text-xs font-medium text-warn-ink" role="alert">
            Revisa los datos de la tarjeta.
          </p>
        )}
        <Button type="submit" className="w-full">
          Guardar la tarjeta
        </Button>
      </div>
    </form>
  )
}

function Fila({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <dt className="shrink-0 text-muted">{k}</dt>
      <dd className="truncate text-right font-semibold">{v}</dd>
    </div>
  )
}

function input(error: boolean) {
  // 16 px: por debajo de eso iOS Safari acerca la pantalla al enfocar el campo.
  return `h-12 w-full rounded-control border bg-white px-3 text-[16px] outline-none transition-colors placeholder:text-[#8A949C] focus:border-brand-dark focus:ring-1 focus:ring-brand-dark ${
    error ? 'border-warn' : 'border-line'
  }`
}

function Campo({ id, label, error, children }: { id: string; label: string; error: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-xs font-medium text-ink">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-[11px] text-warn-ink">{error}</p>}
    </div>
  )
}
