import MenuPage from './MenuPage.jsx'
import { all } from './menu.js'

export default function Desserts() { return <MenuPage title="Dessert menu" items={all.filter(d => d.course === 'Dessert')} courses={false} /> }
