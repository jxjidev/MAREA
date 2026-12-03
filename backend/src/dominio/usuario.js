export function exigirUsuario(usuarioId) {
  if (typeof usuarioId !== 'string' || usuarioId === '') {
    throw new Error('A operação exige o identificador do usuário.');
  }
}
