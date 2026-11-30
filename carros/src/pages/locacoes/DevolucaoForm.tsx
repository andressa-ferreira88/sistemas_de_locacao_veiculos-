import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";

import type { Locacao } from "../../models/Locacao";

import {
  calcularDiarias,
  calcularValorLocacao
} from "../../models/Locacao";

import {
  vistoriaInicial,
  niveisCombustivel
} from "../../models/Vistoria";

import { locacaoService } from "../../services/locacaoService";

export function DevolucaoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState<Locacao | null>(null);
  const [vistoria, setVistoria] = useState(vistoriaInicial);
  const [dataDevolucao, setDataDevolucao] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!id) return;

    locacaoService.buscarPorId(id)
      .then((dados) => {
        setLocacao(dados);

        setVistoria({
          ...vistoriaInicial,
          tipo: "DEVOLUCAO",
          km: dados.kmRetirada
        });
      })
      .catch(() => setErro("Erro ao carregar a locação."))
      .finally(() => setCarregando(false));
  }, [id]);

  const diariasPrevistas = locacao
    ? calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
      )
    : 0;

  const diaria = locacao && diariasPrevistas > 0
    ? Math.round(locacao.valorTotal / diariasPrevistas * 100) / 100
    : 0;

  const valorFinal = locacao
    ? calcularValorLocacao(
        locacao.dataRetirada,
        dataDevolucao,
        diaria
      )
    : 0;

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!id || salvando) return;

    setErro("");
    setSalvando(true);

    try {
      await locacaoService.finalizar(
        id,
        dataDevolucao,
        vistoria
      );

      navigate("/locacoes");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao finalizar a locação."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">

      <Card title="Devolução do veículo">

        {erro && <Alert type="danger" message={erro} />}

        {carregando ? (
          <p>Carregando...</p>
        ) : locacao?.status === "ABERTA" ? (

          <form onSubmit={salvar}>

            <p>
              Quilometragem de retirada: {locacao.kmRetirada} km
            </p>

            <Input
              label="Data e hora da devolução"
              name="dataDevolucao"
              type="datetime-local"
              value={dataDevolucao}
              onChange={setDataDevolucao}
            />

            <Input
              label="Quilometragem de devolução"
              name="kmDevolucao"
              type="number"
              value={Number.isNaN(vistoria.km) ? "" : vistoria.km}
              onChange={(value) =>
                setVistoria({
                  ...vistoria,
                  km: value === "" ? NaN : Number(value)
                })
              }
            />

            <Select
              label="Nível de combustível"
              name="nivelCombustivel"
              value={vistoria.nivelCombustivel}
              options={niveisCombustivel}
              onChange={(value) => {
                const nivel = niveisCombustivel.find(
                  (item) => item.value === value
                );

                if (nivel) {
                  setVistoria({
                    ...vistoria,
                    nivelCombustivel: nivel.value
                  });
                }
              }}
            />

            <TextArea
              label="Observações"
              name="observacoes"
              value={vistoria.observacoes}
              onChange={(value) =>
                setVistoria({
                  ...vistoria,
                  observacoes: value
                })
              }
            />

            <Card title="Resumo da devolução">
              <p>
                Valor previsto: R$ {locacao.valorTotal.toFixed(2)}
              </p>

              <h4 className="text-success">
                Valor final: R$ {valorFinal.toFixed(2)}
              </h4>
            </Card>

            <div className="d-flex gap-2">
              <Button
                label="Finalizar locação"
                type="submit"
                variant="success"
                disabled={salvando}
              />

              <Button
                label="Cancelar"
                variant="secondary"
                onClick={() => navigate("/locacoes")}
              />
            </div>

          </form>

        ) : (
          <>
            <p>Locação indisponível para devolução.</p>

            <Button
              label="Voltar"
              onClick={() => navigate("/locacoes")}
            />
          </>
        )}

      </Card>
    </main>
  );
}
