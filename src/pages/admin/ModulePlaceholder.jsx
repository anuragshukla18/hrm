
import { Construction } from 'lucide-react'

function ModulePlaceholder({ title }) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">

      <div className="text-center bg-white rounded-2xl border border-slate-200 shadow-sm p-8 max-w-md w-full">

        <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto">
          <Construction size={30} />
        </div>

        <h1 className="text-2xl font-bold text-slate-800 mt-5">
          {title}
        </h1>

        <p className="text-slate-500 text-sm mt-2">
          This module is currently under development.
        </p>

      </div>

    </div>
  )
}

export default ModulePlaceholder
