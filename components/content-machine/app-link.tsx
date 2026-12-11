// Enlace con navegación normal del navegador.
// vinext 1.0.0-beta.5 rompe la navegación cliente de next/link en el build de
// producción ("navigateClientSide is not a function"): el clic se cancela y no
// pasa nada. Un <a> simple recarga la página y siempre funciona.
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean };

export default function AppLink({ prefetch: _prefetch, ...props }: Props) {
  return <a {...props} />;
}
