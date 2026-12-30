import { Photo } from './MenuPage.jsx'

export default function Aboutus({ children }) {
  return <section className="page about">
    <h2>Ten kitchens, one table.</h2>
    <p>Tastique brings Italian, Chinese, Continental, Indian, Japanese, American, Mexican, Korean, Vietnamese and French cooking to one menu. Open any dish to see what goes into it.</p>
    <div className="trio">{['Chef', 'Spice', 'Wood-fired oven'].map(t => <div key={t}><Photo title={t} /></div>)}</div>
    <h3>How we cook</h3><p>Dishes are made to order. Tell us about any allergy before you order, as our kitchen handles nuts, dairy, gluten, egg and seafood.</p>
    {children}<h3>Visit</h3><p>Open daily, 11 am to 11 pm.</p>
  </section>
}
