import { Clock, PawPrint, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'
import LottieComponent from 'lottie-react'
import { useState, useEffect } from 'react'

// Trata a incompatibilidade de import da biblioteca Lottie
const Lottie = (LottieComponent as any).default || LottieComponent

export default function EmBreve() {
  const [animationData, setAnimationData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    fetch('/cat-playing.json')
      .then(response => {
        if (!response.ok) {
          throw new Error('Arquivo não encontrado')
        }
        return response.json()
      })
      .then(data => {
        if (data && typeof data === 'object' && data.v) {
          setAnimationData(data)
        } else {
          throw new Error('JSON inválido')
        }
        setLoading(false)
      })
      .catch(err => {
        console.error('Erro ao carregar animação:', err)
        setError(true)
        setLoading(false)
      })
  }, [])

  // Loading state
  if (loading) {
    return (
      <section className="page container">
        <div className="embreve-container">
          <div className="embreve-animation-wrapper">
            <div className="lottie-placeholder">
              <PawPrint size={64} className="loading-icon" />
              <p>Carregando animação...</p>
            </div>
          </div>
          <div className="embreve-content">
            <h1>Em breve teremos novidades</h1>
            <p>Nossa equipe está trabalhando...</p>
            <Link to="/" className="button button-primary">
              Voltar ao início
            </Link>
          </div>
        </div>
      </section>
    )
  }

  // Fallback se houver erro ou sem dados
  if (error || !animationData) {
    return (
      <section className="page container">
        <div className="embreve-container">
          <div className="embreve-animation-wrapper">
            <div className="lottie-placeholder">
              <div className="fallback-animation">
                <PawPrint size={72} className="paw-icon" />
                <div className="paw-prints">
                  <span>•</span>
                  <span>•</span>
                  <span>•</span>
                </div>
              </div>
            </div>
          </div>
          <div className="embreve-content">
            <div className="embreve-icon-wrapper">
              <PawPrint size={48} />
              <span className="embreve-badge">
                <Clock size={14} />
                Em desenvolvimento
              </span>
            </div>
            <h1>Em breve teremos novidades</h1>
            <p>
              Nossa equipe está trabalhando para oferecer uma experiência ainda
              melhor. Esta funcionalidade será disponibilizada em uma próxima
              atualização do Pegadas Pet.
            </p>
            <div className="embreve-features">
              <div className="feature-item">
                <Sparkles size={16} />
                <span>Novas funcionalidades</span>
              </div>
              <div className="feature-item">
                <Sparkles size={16} />
                <span>Experiência melhorada</span>
              </div>
              <div className="feature-item">
                <Sparkles size={16} />
                <span>Mais conexões</span>
              </div>
            </div>
            <div className="embreve-notify">
              <p>Quer ser avisado quando lançar?</p>
              <Link to="/" className="button button-primary">
                Voltar ao início
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="page container">
      <div className="embreve-container">
        <div className="embreve-animation-wrapper">
          <div className="lottie-container">
            <Lottie
              animationData={animationData}
              loop={true}
              autoplay={true}
              style={{ 
                width: '100%', 
                height: '100%',
                maxWidth: '500px',
                margin: '0 auto'
              }}
            />
          </div>
          <div className="animation-badge">
            <PawPrint size={14} />
            <span>Em desenvolvimento</span>
          </div>
        </div>

        <div className="embreve-content">
          <div className="embreve-icon-wrapper">
            <PawPrint size={48} />
            <span className="embreve-badge">
              <Clock size={14} />
              Em desenvolvimento
            </span>
          </div>

          <h1>Em breve teremos novidades</h1>

          <p>
            Nossa equipe está trabalhando para oferecer uma experiência ainda
            melhor. Esta funcionalidade será disponibilizada em uma próxima
            atualização do Pegadas Pet.
          </p>

          <div className="embreve-features">
            <div className="feature-item">
              <Sparkles size={16} />
              <span>Novas funcionalidades</span>
            </div>
            <div className="feature-item">
              <Sparkles size={16} />
              <span>Experiência melhorada</span>
            </div>
            <div className="feature-item">
              <Sparkles size={16} />
              <span>Mais conexões</span>
            </div>
          </div>

          <div className="embreve-notify">
            <p>Quer ser avisado quando lançar?</p>
            <Link to="/" className="button button-primary">
              Voltar ao início
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}