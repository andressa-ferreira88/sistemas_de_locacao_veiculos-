
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Modal } from "../../components/Modal";
import { Alert } from "../../components/Alert";

import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";

import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";
import { marcaService } from "../../services/marcaService";
import { locacaoService } from "../../services/locacaoService";

export function VeiculoList() {
  const navigate = useNavigate();

  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [disponibilidade, setDisponibilidade] =
    useState<Record<string, string>>({});

  const [selecionado, setSelecionado] =
    useState<Veiculo | null>(null);

  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    Promise.all([
      veiculoService.listar(),
      modeloService.listar(),
      marcaService.listar(),
      locacaoService.consultarDisponibilidade()
    ])
      .then(([listaVeiculos, listaModelos, listaMarcas, status]) => {
        setVeiculos(listaVeiculos);
        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setDisponibilidade(status);
      })
      .catch(() => {
        setErro("Erro ao carregar os veículos.");
      })
      .finally(() => setCarregando(false));
  }, []);

  function buscarNomeModelo(modeloId: string): string {
    const modelo = modelos.find(
      (item) => item.id === modeloId
    );

    if (!modelo) {
      return "Modelo não encontrado";
    }

    const marca = marcas.find(
      (item) => item.id === modelo.marcaId
    );

    return `${marca?.nome ?? ""} ${modelo.nome}`.trim();
  }

  async function confirmarExclusao() {
    if (!selecionado?.id || excluindo) return;

    setErro("");
    setMensagem("");
    setExcluindo(true);

    try {
      await veiculoService.excluir(selecionado.id);

      setVeiculos((lista) =>
        lista.filter(
          (veiculo) => veiculo.id !== selecionado.id
        )
      );

      setMensagem("Veículo excluído com sucesso.");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao excluir o veículo."
      );
    } finally {
      setSelecionado(null);
      setExcluindo(false);
    }
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h1>Veículos</h1>

        <Button
          label="Novo veículo"
          variant="success"
          onClick={() => navigate("/veiculos/novo")}
        />

      </div>

      {mensagem && (
        <Alert type="success" message={mensagem} />
      )}

      {erro && (
        <Alert type="danger" message={erro} />
      )}

      {carregando ? (
        <p>Carregando veículos...</p>
      ) : (
        <Table<Veiculo>
          columns={[
            {
              header: "Placa",
              render: (veiculo) => veiculo.placa
            },
            {
              header: "Chassi",
              render: (veiculo) => veiculo.chassi
            },
            {
              header: "Modelo",
              render: (veiculo) =>
                buscarNomeModelo(veiculo.modeloId)
            },
            {
              header: "Ano",
              render: (veiculo) =>
                veiculo.anoFabricacao
            },
            {
              header: "Cor",
              render: (veiculo) => veiculo.cor
            },
            {
              header: "Quilometragem",
              render: (veiculo) =>
                `${veiculo.kmRodado.toLocaleString("pt-BR")} km`
            },
            {
              header: "Disponibilidade",
              render: (veiculo) => {
                const status = disponibilidade[veiculo.id ?? ""];

                if (status === "LOCADO") {
                  return (
                    <span className="badge bg-primary">
                      Locado
                    </span>
                  );
                }

                if (status === "MANUTENCAO") {
                  return (
                    <span className="badge bg-warning text-dark">
                      Em manutenção
                    </span>
                  );
                }

                if (status === "DISPONIVEL") {
                  return (
                    <span className="badge bg-success">
                      Disponível
                    </span>
                  );
                }

                return (
                  <span className="badge bg-secondary">
                    Não identificado
                  </span>
                );
              }
            },
            {
              header: "Histórico",
              render: (veiculo) => (
                <Button
                  label="Histórico"
                  variant="secondary"
                  onClick={() =>
                    navigate(`/veiculos/${veiculo.id}/manutencoes`)
                  }
                />
              )
            }

          ]}
          data={veiculos}
          onEdit={(veiculo) =>
            navigate(`/veiculos/editar/${veiculo.id}`)
          }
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
        Deseja realmente excluir o veículo de placa
        {" "}{selecionado?.placa}?
      </Modal>

    </main>
  );
}
