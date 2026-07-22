import PetForm from '../components/pets/PetForm'
import SectionTitle from '../components/SectionTitle'

export default function PerdiMeuPet() {
  return (
    <section className="page container">
      <SectionTitle
        eyebrow="Alerta pet"
        title="Cadastre seu pet desaparecido"
        description="Quanto mais detalhes e imagens você fornecer, maiores serão as chances de reconhecimento pela comunidade."
      />

      <PetForm modo="perdido" />
    </section>
  )
}