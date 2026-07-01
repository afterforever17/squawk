import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { useAuth } from '@/auth/useAuth'
import { usePersonalization } from './usePersonalization'
import { hasSeenIntro, markIntroSeen } from './introSeen'

export function PersonalizationGate() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { data: personalization } = usePersonalization()

  useEffect(() => {
    if (!user || !personalization) return
    if (personalization.questionnaireCompleted) return
    if (hasSeenIntro(user.userId)) return
    if (location.pathname === '/personalize') return
    markIntroSeen(user.userId)
    navigate('/personalize')
  }, [user, personalization, location.pathname, navigate])

  return null
}
