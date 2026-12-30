import MenuPage from './MenuPage.jsx'
import { all } from './menu.js'

export default function Drinks() { return <MenuPage title="Drinks" items={all.filter(d => d.course === 'Drinks')} courses={false} /> }
