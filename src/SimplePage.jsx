// One centred column: forms and short messages
export default function SimplePage({ title, onSubmit, children }) {
  const Tag = onSubmit ? 'form' : 'section'
  return <Tag className="auth" onSubmit={onSubmit}><h2>{title}</h2>{children}</Tag>
}
export const LoginFirst = ({ title }) => <SimplePage title={title}><a className="btn btn-primary" href="#login">Log in</a><a href="#signup">Create an account</a></SimplePage>
