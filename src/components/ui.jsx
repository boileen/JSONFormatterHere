export function Button({ className = '', type = 'button', ...props }) {
  return <button type={type} className={`button ${className}`} {...props} />
}

export function Card({ className = '', ...props }) {
  return <section className={`card ${className}`} {...props} />
}

export function TextInput({ className = '', ...props }) {
  return <input className={`text-input ${className}`} {...props} />
}

export function Status({ children, className = '', ...props }) {
  return <p className={`status ${className}`} role="status" {...props}>{children}</p>
}
