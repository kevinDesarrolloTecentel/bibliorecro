import { cibFacebook, cibInstagram } from '@coreui/icons'
import CIcon from '@coreui/icons-react'
import { CFooter } from '@coreui/react-pro'

const cibX: string[] = [
  '24 24',
  "<path d='M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z'/>",
]

const AppFooter = () => {
  const currentYear = new Date().getFullYear()
  return (
    <CFooter className="px-4">
      <div className='text-center text-md-start'>
        <span className="ms-1">&copy; {currentYear} <strong> CC EL RECREO.</strong> <p>Todos los derechos reservados.</p></span>
      </div>
      <div className="text-center mb-3">
        <a
          className='fw-bold text-decoration-none text-gray-400 powered-by'
          href="https://es-la.facebook.com/Tecentel/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="me-1"><strong> Powered By </strong></span>
          <div className="className">
            <span style={{ color: "rgba(4, 84, 134, 1)" }}><i><b>TECE</b></i></span>
            <span style={{ color: "rgb(55, 184, 204)" }}><i><b>NTEL S.A.</b></i></span>
          </div>
        </a>
      </div>
      <div className='text-center text-md-end'>
        <ul className='list-unstyled list-inline'>
          <li className="list-inline-item">
            <a href="https://es-la.facebook.com/ccelrecreo/" target="_blank" rel="noopener noreferrer">
              <CIcon icon={cibFacebook} size='lg' style={{ color: "rgb(55, 184, 204)" }} />
            </a>
          </li>
          <li className="list-inline-item">
            <a href="https://www.instagram.com/ccelrecreo/?hl=es-la" target="_blank" rel="noopener noreferrer">
              <CIcon icon={cibInstagram} size='lg' style={{ color: "rgb(55, 184, 204)" }} />
            </a>
          </li>
          <li className="list-inline-item">
            <a href="https://x.com/elrecreoquito?lang=en" target="_blank" rel="noopener noreferrer">
              <CIcon icon={cibX} size='lg' style={{ color: "rgb(55, 184, 204)" }} />
            </a>
          </li>
        </ul>
      </div>
    </CFooter>
  )
}

export default AppFooter
