import PetForm from '../../components/pets/PetForm'
import SectionTitle from '../../components/SectionTitle'

export default function CadastroPet() {
  return (
    <section className="page container">
      <SectionTitle
        eyebrow="Adoção responsável"
        title="Cadastre um pet para adoção"
        description="Compartilhe as informações do animal para ajudar a encontrar uma família responsável e um novo lar."
      />

      <PetForm modo="adocao" />
    </section>
  )
}