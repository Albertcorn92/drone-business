import {brand} from './brand.config'

export function Logo(){
  return <span className="wordmark">
    <svg viewBox="0 0 52 40" width="40" height="34" fill="currentColor" aria-hidden="true">
      <path d="M1 34 25 3l5 7-18 24zm16 0 15-20 18 20H39l-7-8-5 8z"/>
      <path fill="#2684ff" d="M1 12h12l4-6H5z"/>
    </svg>{brand.name}
  </span>
}
