import { useState, type FormEvent, type ReactNode } from 'react'
import { IconCard, IconCheck, IconStar } from '../../components/Icons'
import { AssumptionNote, Button, ExampleTag } from '../../components/ui'
import { EXAMPLE_MEMBERSHIP_MONTHLY, formatRD } from '../../data/towers'
import { useStore } from '../store'
import { Card, Label, ScreenHeader } from './shared'

type Paso = 'cuenta' | 'tarjeta'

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
/** Cédula dominicana: 11 dígitos, 000-0000000-0. */
export const formatoCedula = (v: string) => {
  const d = soloDigitos(v).slice(0, 11)
  if (d.length <= 3) return d
  if (d.length <= 10) return `${d.slice(0, 3)}-${d.slice(3)}`
  return `${d.slice(0, 3)}-${d.slice(3, 10)}-${d.slice(10)}`
}

/**
 * Alta de la suscripción propia de ParkLink: primero la cuenta, después la tarjeta
 * con la que se cobra la mensualidad. Con el banco no hace falta, porque la cuenta
 * y el medio de pago ya existen del lado del banco.
 */
export function Suscripcion({ onListo, onCancelar }: { onListo: () => void; onCancelar: () => void }) {
  const s = useStore()
  const [paso, setPaso] = useState<Paso>('cuenta')
  const [intento, setIntento] = useState(false)

  // Si ya hay cuenta, se precarga para no volver a escribirla.
  const [nombre, setNombre] = useState(s.cuenta?.nombre ?? '')
  const [cedula, setCedula] = useState(s.cuenta?.cedula ?? '')
  const [correo, setCorreo] = useState(s.cuenta?.correo ?? '')
  const [telefono, setTelefono] = useState(s.cuenta?.telefono ?? '')
  const [clave, setClave] = useState('')

  const [titular, setTitular] = useState(s.pago?.titular ?? '')
  const [numero, setNumero] = useState('')
  const [vence, setVence] = useState(s.pago?.vence ?? '')
  const [cvv, setCvv] = useState('')

  const yaHabiaCuenta = !!s.cuenta
  const errCuenta = {
    nombre: nombre.trim().length < 3 ? 'Escribe tu nombre y apellido.' : '',
    cedula: soloDigitos(cedula).length !== 11 ? 'La cédula lleva 11 dígitos.' : '',
    correo: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) ? 'Escribe un correo válido.' : '',
    telefono: soloDigitos(telefono).length !== 10 ? 'El teléfono lleva 10 dígitos.' : '',
    clave: yaHabiaCuenta ? '' : clave.length < 8 ? 'La contraseña lleva 8 caracteres o más.' : '',
  }
  const errTarjeta = {
    titular: titular.trim().length < 3 ? 'Escribe el nombre como aparece en la tarjeta.' : '',
    numero: soloDigitos(numero).length !== 16 ? 'La tarjeta debe tener 16 dígitos.' : '',
    vence: !/^(0[1-9]|1[0-2])\/\d{2}$/.test(vence) ? 'Usa el formato MM/AA.' : '',
    cvv: !/^\d{3}$/.test(cvv) ? 'Son 3 dígitos.' : '',
  }
  const errores = paso === 'cuenta' ? errCuenta : errTarjeta
  const valido = Object.values(errores).every((e) => !e)
  const err = (k: string) => (intento && (errores as Record<string, string>)[k] ? (errores as Record<string, string>)[k] : '')

  function enviar(e: FormEvent) {
    e.preventDefault()
    setIntento(true)
    if (!valido) return
    if (paso === 'cuenta') {
      s.setCuenta({ nombre: nombre.trim(), cedula, correo: correo.trim(), telefono })
      setPaso('tarjeta')
      setIntento(false)
      return
    }
    s.setPago({ titular: titular.trim(), last4: soloDigitos(numero).slice(-4), vence })
    s.setMembership({ kind: 'subscription' })
    onListo()
  }

  return (
    <form onSubmit={enviar} noValidate className="flex min-h-full flex-col">
      <ScreenHeader
        title={paso === 'cuenta' ? 'Crea tu cuenta' : 'Tarjeta de cobro'}
        onBack={paso === 'cuenta' ? onCancelar : () => { setPaso('cuenta'); setIntento(false) }}
      />

      <div className="flex-1 space-y-3 px-4 pb-4 pt-3">
        <Pasos paso={paso} />

        {paso === 'cuenta' ? (
          <>
            <Card>
              <div className="flex items-center justify-between">
                <Label as="h3">Tus datos</Label>
                <IconStar className="h-5 w-5 text-brand-dark" />
              </div>
              <p className="mt-1 text-xs text-muted">
                La cuenta es lo que te permite entrar a las torres con tu membresía desde cualquier teléfono.
              </p>
              <div className="mt-3 space-y-3">
                <Campo id="s-nombre" label="Nombre y apellido" error={err('nombre')}>
                  <input id="s-nombre" autoComplete="off" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Como aparece en tu cédula" className={input(!!err('nombre'))} aria-invalid={!!err('nombre')} />
                </Campo>
                <Campo id="s-cedula" label="Cédula" error={err('cedula')}>
                  <input id="s-cedula" inputMode="numeric" autoComplete="off" value={cedula} onChange={(e) => setCedula(formatoCedula(e.target.value))} placeholder="000-0000000-0" className={`${input(!!err('cedula'))} tabular-nums`} aria-invalid={!!err('cedula')} />
                </Campo>
                <Campo id="s-correo" label="Correo" error={err('correo')}>
                  <input id="s-correo" type="email" inputMode="email" autoComplete="off" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="tucorreo@ejemplo.com" className={input(!!err('correo'))} aria-invalid={!!err('correo')} />
                </Campo>
                <Campo id="s-tel" label="Teléfono" error={err('telefono')}>
                  <input id="s-tel" inputMode="numeric" autoComplete="off" value={telefono} onChange={(e) => setTelefono(formatoTelefono(e.target.value))} placeholder="809 000 0000" className={`${input(!!err('telefono'))} tabular-nums`} aria-invalid={!!err('telefono')} />
                </Campo>
                {!yaHabiaCuenta && (
                  <Campo id="s-clave" label="Contraseña" error={err('clave')}>
                    <input id="s-clave" type="password" autoComplete="off" value={clave} onChange={(e) => setClave(e.target.value)} placeholder="8 caracteres o más" className={input(!!err('clave'))} aria-invalid={!!err('clave')} />
                  </Campo>
                )}
              </div>
              <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
                Cuenta simulada. Es un mockup: no escribas datos reales, no se crea ninguna cuenta y nada se guarda.
              </p>
            </Card>
            <AssumptionNote>
              El registro con cédula, la verificación del correo y las condiciones del servicio están por definir.
            </AssumptionNote>
          </>
        ) : (
          <>
            <Card className="!p-0">
              <div className="flex items-center justify-between px-4 pt-3">
                <Label as="h3">Qué se te cobra</Label>
                <ExampleTag>Precio de ejemplo</ExampleTag>
              </div>
              <dl className="mt-2 divide-y divide-line border-y border-line text-sm">
                <Fila k="Suscripción ParkLink" v={`${formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)} al mes`} />
                <Fila k="Primer cobro" v="Hoy" />
                <Fila k="Después" v="Cada mes, el mismo día" />
                <Fila k="Cancelar" v="Cuando quieras, desde la app" />
              </dl>
              <p className="px-4 py-3 text-xs text-muted">
                Entras a las 10 torres sin pagar cada vez. Las reservas no se cobran aparte.
              </p>
            </Card>

            <Card>
              <div className="flex items-center justify-between">
                <Label as="h3">Tarjeta</Label>
                <IconCard className="h-5 w-5 text-muted" />
              </div>
              <div className="mt-3 space-y-3">
                <Campo id="t-nombre" label="Nombre en la tarjeta" error={err('titular')}>
                  <input id="t-nombre" autoComplete="off" value={titular} onChange={(e) => setTitular(e.target.value)} placeholder="Como aparece en la tarjeta" className={input(!!err('titular'))} aria-invalid={!!err('titular')} />
                </Campo>
                <Campo id="t-num" label="Número de tarjeta" error={err('numero')}>
                  <input id="t-num" inputMode="numeric" autoComplete="off" value={numero} onChange={(e) => setNumero(formatoTarjeta(e.target.value))} placeholder="0000 0000 0000 0000" className={`${input(!!err('numero'))} tabular-nums`} aria-invalid={!!err('numero')} />
                </Campo>
                <div className="grid grid-cols-2 gap-3">
                  <Campo id="t-vence" label="Vence" error={err('vence')}>
                    <input id="t-vence" inputMode="numeric" autoComplete="off" value={vence} onChange={(e) => setVence(formatoVence(e.target.value))} placeholder="MM/AA" className={`${input(!!err('vence'))} tabular-nums`} aria-invalid={!!err('vence')} />
                  </Campo>
                  <Campo id="t-cvv" label="CVV" error={err('cvv')}>
                    <input id="t-cvv" inputMode="numeric" autoComplete="off" value={cvv} onChange={(e) => setCvv(soloDigitos(e.target.value).slice(0, 3))} placeholder="000" className={`${input(!!err('cvv'))} tabular-nums`} aria-invalid={!!err('cvv')} />
                  </Campo>
                </div>
              </div>
              <p className="mt-3 rounded-r-control border-l-[3px] border-brand-dark bg-soft px-3 py-2 text-[11px] text-brand-deep">
                Pago simulado. Es un mockup: no escribas datos reales, no se cobra nada y la tarjeta no se guarda.
              </p>
            </Card>
          </>
        )}
      </div>

      <div className="sticky bottom-0 z-10 border-t border-line bg-white px-4 pb-4 pt-3">
        {intento && !valido && (
          <p className="mb-2 text-xs font-medium text-warn-ink" role="alert">
            Revisa los datos marcados.
          </p>
        )}
        <Button type="submit" className="w-full">
          {paso === 'cuenta' ? 'Continuar' : `Suscribirme por ${formatRD(EXAMPLE_MEMBERSHIP_MONTHLY)} al mes`}
        </Button>
      </div>
    </form>
  )
}

function Pasos({ paso }: { paso: Paso }) {
  const items: [Paso, string][] = [
    ['cuenta', 'Cuenta'],
    ['tarjeta', 'Tarjeta'],
  ]
  return (
    <ol className="flex items-center gap-2 px-1" aria-label="Pasos de la suscripción">
      {items.map(([p, label], i) => {
        const hecho = paso === 'tarjeta' && p === 'cuenta'
        const activo = paso === p
        return (
          <li key={p} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-plate text-[11px] font-bold ${
                hecho ? 'bg-ok text-white' : activo ? 'bg-brand-deep text-white' : 'bg-full-bg text-muted'
              }`}
              aria-current={activo ? 'step' : undefined}
            >
              {hecho ? <IconCheck className="h-3.5 w-3.5" /> : i + 1}
            </span>
            <span className={`text-xs ${activo || hecho ? 'font-semibold text-ink' : 'text-muted'}`}>{label}</span>
            {i === 0 && <span className={`h-px flex-1 ${hecho ? 'bg-ok' : 'bg-line'}`} aria-hidden="true" />}
          </li>
        )
      })}
    </ol>
  )
}

function Fila({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2.5">
      <dt className="text-muted">{k}</dt>
      <dd className="text-right font-semibold">{v}</dd>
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
