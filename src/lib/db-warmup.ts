// Database connection warmup utility
import NeonDB from './neon'

let isWarmedUp = false

export async function warmUpDatabase() {
  if (isWarmedUp) return
  
  try {
    console.log('Warming up database connection...')
    await NeonDB.warmUpConnection()
    isWarmedUp = true
  } catch (error) {
    console.error('Database warmup failed:', error)
  }
}

// Auto-warmup on module load (for serverless functions)
if (typeof window === 'undefined') {
  warmUpDatabase()
}