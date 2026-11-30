
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";

import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";

import { modeloService } from "../../services/modeloService";
import { marcaService } from "../../services/marcaService";
import { categoriaService } from "../../services/categoriaService";

export function ModeloList() {
  const navigate = useNavigate();

  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [selecionado, setSelecionado] = useState<Modelo | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    Promise.all([
      modeloService.listar(),
      marcaService.listar(),
      categoriaService.listar()
    ])
      .then(([listaModelos, listaMarcas, listaCategorias]) => {
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
      })
      .catch(() => {
        setErro("Erro ao carregar os modelos.");
      })
      .finally(() => setCarregando(false));
  }, []);

  async function confirmarExclusao() {
    if (!selecionado?.id || excluindo) return;

    setErro("");
    setMensagem("");
    setExcluindo(true);

    try {
      await modeloService.excluir(selecionado.id);
      setModelos((lista) => lista.filter((modelo) => modelo.id !== selecionado.id));
      setMensagem("Modelo excluído com sucesso.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao excluir o modelo.");
    } finally {
      setSelecionado(null);
      setExcluindo(false);
    }
  }

  function buscarNomeMarca(id: string): string {
    return marcas.find((marca) => marca.id === id)?.nome
      ?? "Não encontrada";
  }

  function buscarNomeCategoria(id: string): string {
    return categorias.find((categoria) => categoria.id === id)?.nome
      ?? "Não encontrada";
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Modelos</h1>

        <Button
          label="Novo modelo"
          variant="success"
          onClick={() => navigate("/modelos/novo")}
        />
      </div>

      {erro && <Alert type="danger" message={erro} />}
      {mensagem && <Alert type="success" message={mensagem} />}

      {carregando ? (
        <p>Carregando modelos...</p>
      ) : (
        <Table<Modelo>
          columns={[
            {
              header: "ID",
              render: (modelo) => modelo.id
            },
            {
              header: "Nome",
              render: (modelo) => modelo.nome
            },
            {
              header: "Ano",
              render: (modelo) => modelo.ano
            },
            {
              header: "Marca",
              render: (modelo) =>
                buscarNomeMarca(modelo.marcaId)
            },
            {
              header: "Categoria",
              render: (modelo) =>
                buscarNomeCategoria(modelo.categoriaId)
            }
          ]}
          data={modelos}
          onEdit={(modelo) => navigate(`/modelos/editar/${modelo.id}`)}
          onDelete={setSelecionado}
        />
      )}

      <Modal
        show={selecionado !== null}
        title="Confirmar exclusão"
        onClose={() => {
          if (!excluindo) setSelecionado(null);
        }}
        onConfirm={confirmarExclusao}
      >
        Deseja realmente excluir o modelo {selecionado?.nome}?
      </Modal>
    </main>
  );
}
