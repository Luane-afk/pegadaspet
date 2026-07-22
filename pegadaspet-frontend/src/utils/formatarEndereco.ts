export function formatarEndereco(endereco?: string | null): string {
  if (!endereco) {
    return 'Localização não informada'
  }

  const partes = endereco
    .split(',')
    .map((parte) => parte.trim())
    .filter(Boolean)

  if (partes.length <= 4) {
    return endereco
  }

  const rua = partes[0]
  const bairro = partes[1]
  const municipio = partes[2]

  return `${rua}, ${bairro}, ${municipio} - RJ`
}