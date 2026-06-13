import { useState } from 'react'
import { Button } from '@/components/ui/button'

function App() {
  const [status, setStatus] = useState('not checked')
  const check = async () => {
    try {
      const res = await fetch('https://localhost:7279/health')
      const data = await res.json()
      setStatus(data.status)
    } catch (e) {
      setStatus('failed — see console')
      console.error(e)
    }
  }
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold text-foreground">Squawk</h1>
      <Button onClick={check}>Check API</Button>
      <p className="text-muted-foreground">API status: {status}</p>
    </div>
  )
}
export default App
