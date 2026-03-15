import type { Category } from '../../api/dto'

const CATEGORIES: Category[] = [
  'timing','morpion','quiz','sport','construction','chant','autre'
]

export function CategorySelect({
  value, onChange
}: { value: Category; onChange: (c: Category) => void }) {
  return (
    <select value={value} onChange={e => onChange(e.target.value as Category)}>
      {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
    </select>
  )
}