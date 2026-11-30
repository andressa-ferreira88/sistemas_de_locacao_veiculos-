
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Button } from "../../components/Button";
import { Table } from "../../components/Table";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";

import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

import { manutencaoService } from "../../services/manutencaoService";
import { veiculoService } from "../../services/veiculoService";
import { modeloService } from "../../services/modeloService";

export function ManutencaoHistorico() {
  const { veiculoId } = useParams<{ veiculoId: string }>();
  const navigate = useNavigate();

  const [veiculo, setVeiculo] =
    useState<Veiculo | null>(null);

  const [modelo, setModelo] =
    useState<Modelo | null>(null);

  const [manutencoes, setManutencoes] =
    useState<Manutencao[]>([]);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        if (!veiculoId) {
          throw new Error("Veículo não identificado.");
        }

        const [dadosVeiculo, listaManutencoes] =
          await Promise.all([
            veiculoService.buscarPorId(veiculoId),
            manutencaoService.listarPorVeiculo(veiculoId)
          ]);

        const dadosModelo = await modeloService.buscarPorId(
          dadosVeiculo.modeloId
        );

        if (!ativo) return;

        setVeiculo(dadosVeiculo);
        setModelo(dadosModelo);

        setManutencoes(
          [...listaManutencoes].sort(
            (a, b) => b.data.localeCompare(a.data)
          )
        );

      } catch (error) {
        if (!ativo) return;

        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar o histórico."
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregarDados();

    return () => {
      ativo = false;
    };
  }, [veiculoId]);

  function formatarValor(valor: number): string {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  function formatarData(data: string): string {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  const valorTotal = manutencoes.reduce(
    (total, manutencao) => total + manutencao.valor,
    0
  );

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between align-items-center mb-4">

        <h1>Histórico de manutenções</h1>

        <Button
          label="Voltar"
          variant="secondary"
          onClick={() => navigate("/veiculos")}
        />

      </div>

      {erro && (
        <Alert type="danger" message={erro} />
      )}

      {carregando ? (
        <p>Carregando histórico...</p>
      ) : veiculo && modelo ? (
        <>

          <Card title="Dados do veículo">

            <div className="row">

              <div className="col-md-6">

                <p>
                  <strong>Modelo: </strong>
                  {modelo.nome}
                </p>

                <p>
                  <strong>Placa: </strong>
                  {veiculo.placa}
                </p>

              </div>

              <div className="col-md-6">

                <p>
                  <strong>Cor: </strong>
                  {veiculo.cor}
                </p>

                <p>
                  <strong>Quilometragem: </strong>
                  {veiculo.kmRodado.toLocaleString("pt-BR")} km
                </p>

              </div>

            </div>

          </Card>

          <div className="row">

            <div className="col-md-6">

              <Card title="Total de manutenções">
                <h3>{manutencoes.length}</h3>
              </Card>

            </div>

            <div className="col-md-6">

              <Card title="Custo total">
                <h3>{formatarValor(valorTotal)}</h3>
              </Card>

            </div>

          </div>

          <Card title="Manutenções realizadas">

            <Table<Manutencao>
              columns={[
                {
                  header: "Data",
                  render: (manutencao) =>
                    formatarData(manutencao.data)
                },
                {
                  header: "Descrição",
                  render: (manutencao) =>
                    manutencao.descricao
                },
                {
                  header: "Valor",
                  render: (manutencao) =>
                    formatarValor(manutencao.valor)
                }
              ]}
              data={manutencoes}
            />

          </Card>

        </>
      ) : null}

    </main>
  );
}
