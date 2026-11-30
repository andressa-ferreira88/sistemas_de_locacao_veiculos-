
import { useState } from "react";
import { Table } from "../components/Table";
import { Modal } from "../components/Modal";
import { Alert } from "../components/Alert";

interface MarcaTeste {
  id: string;
  nome: string;
}

export function Home() {
  const [marcas, setMarcas] = useState<MarcaTeste[]>([
    { id: "1", nome: "Volkswagen" },
    { id: "2", nome: "Fiat" },
    { id: "3", nome: "Toyota" }
  ]);

  const [selecionada, setSelecionada] =
    useState<MarcaTeste | null>(null);

  const [mensagem, setMensagem] = useState("");

  function confirmarExclusao() {
    if (selecionada) {
      setMarcas((lista) =>
        lista.filter((marca) => marca.id !== selecionada.id)
      );

      setMensagem("Registro excluído com sucesso!");
      setSelecionada(null);
    }
  }

  return (
    <main className="container py-5">
      <h1>Sistema de Locação de Veículos</h1>

      <p className="text-secondary">
        Teste dos componentes de listagem
      </p>

      <hr />

      {mensagem && (
        <Alert type="success" message={mensagem} />
      )}

      <Table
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
          window.alert(`Editar: ${marca.nome}`)
        }
        onDelete={setSelecionada}
      />

      <Modal
        show={selecionada !== null}
        title="Confirmar exclusão"
        onClose={() => setSelecionada(null)}
        onConfirm={confirmarExclusao}
      >
        Deseja excluir a marca {selecionada?.nome}?
      </Modal>
    </main>
  );
}
