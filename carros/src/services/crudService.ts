
import { api } from "./api";

export function criarCrudService<T>(recurso: string) {
  return {
    listar: async (): Promise<T[]> =>
      (await api.get<T[]>(recurso)).data,

    buscarPorId: async (id: string): Promise<T> =>
      (await api.get<T>(`${recurso}/${id}`)).data,

    criar: async (dados: T): Promise<T> =>
      (await api.post<T>(recurso, dados)).data,

    atualizar: async (
      id: string,
      dados: T
    ): Promise<T> =>
      (await api.put<T>(`${recurso}/${id}`, dados)).data,

    excluir: async (id: string): Promise<void> => {
      await api.delete(`${recurso}/${id}`);
    }
  };
}
