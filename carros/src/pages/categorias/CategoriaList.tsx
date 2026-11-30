
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";

import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../services/categoriaService";

export function CategoriaList() {
  const [categorias, setCategorias] =
    useState<Categoria[]>([]);

  const [selecionada, setSelecionada] =
    useState<Categoria | null>(null);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [excluindo, setExcluindo] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    categoriaService.listar()
      .then(setCategorias)
      .catch(() => {
        setErro("Erro ao carregar as categorias.");
      })
      .finally(() => setCarregando(false));
  }, []);

  async function confirmarExclusao() {
    if (!selecionada?.id || excluindo) return;

    setErro("");
    setMensagem("");
    setExcluindo(true);

    try {
      await categoriaService.excluir(selecionada.id);

      setCategorias((lista) =>
        lista.filter((categoria) =>
          categoria.id !== selecionada.id
        )
      );

      setMensagem("Categoria excluída com sucesso.");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao excluir a categoria."
      );
    } finally {
      setSelecionada(null);
      setExcluindo(false);
    }
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Categorias</h1>

        <Button
          label="Nova categoria"
          variant="success"
          onClick={() => navigate("/categorias/novo")}
        />
      </div>

      {mensagem && (
        <Alert type="success" message={mensagem} />
      )}

      {erro && (
        <Alert type="danger" message={erro} />
      )}

      {carregando ? (
        <p>Carregando categorias...</p>
      ) : (
        <Table<Categoria>
          columns={[
            {
              header: "ID",
              render: (categoria) => categoria.id
            },
            {
              header: "Nome",
              render: (categoria) => categoria.nome
            },
            {
              header: "Valor da diária",
              render: (categoria) =>
                categoria.valorLocacao.toLocaleString(
                  "pt-BR",
                  {
                    style: "currency",
                    currency: "BRL"
                  }
                )
            }
          ]}
          data={categorias}
          onEdit={(categoria) =>
            navigate(`/categorias/editar/${categoria.id}`)
          }
          onDelete={setSelecionada}
        />
      )}

      <Modal
        show={selecionada !== null}
        title="Confirmar exclusão"
        onClose={() => {
          if (!excluindo) setSelecionada(null);
        }}
        onConfirm={confirmarExclusao}
      >
        Deseja realmente excluir a categoria
        {" "}{selecionada?.nome}?
      </Modal>

    </main>
  );
}
