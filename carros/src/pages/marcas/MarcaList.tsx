
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";

import type { Marca } from "../../models/Marca";
import { marcaService } from "../../services/marcaService";

export function MarcaList() {
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [selecionada, setSelecionada] =
    useState<Marca | null>(null);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [excluindo, setExcluindo] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    marcaService.listar()
      .then(setMarcas)
      .catch(() => {
        setErro("Erro ao carregar as marcas.");
      })
      .finally(() => setCarregando(false));
  }, []);

  async function confirmarExclusao() {
    if (!selecionada?.id || excluindo) return;

    setErro("");
    setMensagem("");
    setExcluindo(true);

    try {
      await marcaService.excluir(selecionada.id);

      setMarcas((lista) =>
        lista.filter((marca) =>
          marca.id !== selecionada.id
        )
      );

      setMensagem("Marca excluída com sucesso.");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao excluir a marca."
      );
    } finally {
      setSelecionada(null);
      setExcluindo(false);
    }
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Marcas</h1>

        <Button
          label="Nova marca"
          variant="success"
          onClick={() => navigate("/marcas/novo")}
        />
      </div>

      {mensagem && (
        <Alert type="success" message={mensagem} />
      )}

      {erro && (
        <Alert type="danger" message={erro} />
      )}

      {carregando ? (
        <p>Carregando marcas...</p>
      ) : (
        <Table<Marca>
          columns={[
            {
              header: "ID",
              render: (marca) => marca.id
            },
            {
              header: "Nome",
              render: (marca) => marca.nome
            }
          ]}
          data={marcas}
          onEdit={(marca) =>
            navigate(`/marcas/editar/${marca.id}`)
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
        Deseja realmente excluir a marca
        {" "}{selecionada?.nome}?
      </Modal>

    </main>
  );
}
