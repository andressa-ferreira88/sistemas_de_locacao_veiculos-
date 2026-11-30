import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Contrato } from "../../models/Contrato";
import type { Vistoria } from "../../models/Vistoria";
import type { Modelo } from "../../models/Modelo";

import { clienteService } from "../../services/clienteService";
import { veiculoService } from "../../services/veiculoService";
import { contratoService } from "../../services/contratoService";
import { vistoriaService } from "../../services/vistoriaService";
import { modeloService } from "../../services/modeloService";

import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { Table } from "../../components/Table";

import type { Locacao } from "../../models/Locacao";
import type { Pagamento } from "../../models/Pagamento";
import type { NotaFiscal } from "../../models/NotaFiscal";

import {
  pagamentoInicial,
  formasPagamento,
  statusPagamento
} from "../../models/Pagamento";

import { notaFiscalInicial } from "../../models/NotaFiscal";

import { locacaoService } from "../../services/locacaoService";
import { pagamentoService } from "../../services/pagamentoService";
import { notaFiscalService } from "../../services/notaFiscalService";

export function LocacaoDetalhe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [locacao, setLocacao] =
    useState<Locacao | null>(null);

  const [cliente, setCliente] = useState<Cliente | null>(null);
  const [veiculo, setVeiculo] = useState<Veiculo | null>(null);
  const [modelo, setModelo] = useState<Modelo | null>(null);
  const [contrato, setContrato] = useState<Contrato | undefined>(undefined);
  const [vistorias, setVistorias] = useState<Vistoria[]>([]);

  const [pagamentos, setPagamentos] =
    useState<Pagamento[]>([]);

  const [notaFiscal, setNotaFiscal] =
    useState<NotaFiscal | undefined>(undefined);

  const [pagamento, setPagamento] =
    useState(pagamentoInicial);

  const [valor, setValor] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;

    async function carregarDados() {
      try {
        if (!id) {
          throw new Error("Loca??o n?o identificada.");
        }

        const [l, p, n, c, v] = await Promise.all([
          locacaoService.buscarPorId(id),
          pagamentoService.listarPorLocacao(id),
          notaFiscalService.buscarPorLocacao(id),
          contratoService.buscarPorLocacao(id),
          vistoriaService.listarPorLocacao(id)
        ]);

        const [dadosCliente, dadosVeiculo] =
          await Promise.all([
            clienteService.buscarPorId(l.clienteId),
            veiculoService.buscarPorId(l.veiculoId)
          ]);

        const dadosModelo = await modeloService.buscarPorId(
          dadosVeiculo.modeloId
        );

        if (!ativo) return;

        setLocacao(l);
        setPagamentos(p);
        setNotaFiscal(n);
        setContrato(c);
        setVistorias(v);

        setCliente(dadosCliente);
        setVeiculo(dadosVeiculo);
        setModelo(dadosModelo);

      } catch (error) {
        if (!ativo) return;

        setErro(
          error instanceof Error
            ? error.message
            : "Erro ao carregar os detalhes da loca??o."
        );
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregarDados();

    return () => {
      ativo = false;
    };

  }, [id]);

  function moeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  }

  const totalPago = pagamentos
    .filter((item) => item.status === "PAGO")
    .reduce((total, item) => total + item.valor, 0);

  const saldo = Math.round(
    ((locacao?.valorTotal ?? 0) - totalPago) * 100
  ) / 100;

  function formatarData(data?: string): string {
    if (!data) return "-";

    if (/^\d{4}-\d{2}-\d{2}$/.test(data)) {
      return data.split("-").reverse().join("/");
    }

    const valor = new Date(data);

    return Number.isFinite(valor.getTime())
      ? valor.toLocaleString("pt-BR")
      : "-";
  }

  async function salvarPagamento(
    event: SubmitEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!id || salvando) return;

    setErro("");
    setMensagem("");

    const valorNumerico = Number(
      valor.replace(",", ".")
    );

    if (
      !valor.trim() ||
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      setErro("Informe um valor válido.");
      return;
    }

    setSalvando(true);

    try {
      const dados: Pagamento = {
        ...pagamento,
        valor: valorNumerico,
        locacaoId: id
      };

      if (pagamento.id) {
        await pagamentoService.atualizar(
          pagamento.id,
          dados
        );
      } else {
        await pagamentoService.criar(dados);
      }

      setPagamentos(
        await pagamentoService.listarPorLocacao(id)
      );

      setPagamento(pagamentoInicial);
      setValor("");
      setMensagem("Pagamento salvo com sucesso.");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao salvar pagamento."
      );
    } finally {
      setSalvando(false);
    }
  }

  function editarPagamento(item: Pagamento) {
    setPagamento(item);
    setValor(String(item.valor));
    setErro("");
    setMensagem("");
  }

  async function emitirNota() {
    if (!id || salvando) return;

    setErro("");
    setMensagem("");
    setSalvando(true);

    try {
      const nota = await notaFiscalService.criar({
        ...notaFiscalInicial,
        locacaoId: id
      });

      setNotaFiscal(nota);
      setMensagem("Nota fiscal emitida com sucesso.");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao emitir nota fiscal."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">

      <div className="d-flex justify-content-between mb-4">

        <h1>Detalhes da locação</h1>

        <Button
          label="Voltar"
          variant="secondary"
          onClick={() => navigate("/locacoes")}
        />

      </div>

      {erro && <Alert type="danger" message={erro} />}

      {mensagem && (
        <Alert type="success" message={mensagem} />
      )}

      {carregando ? (
        <p>Carregando...</p>
      ) : locacao ? (
        <>

          <Card title="Dados do cliente">
            <p><strong>Nome:</strong> {cliente?.nome ?? "-"}</p>
            <p><strong>CPF:</strong> {cliente?.cpf ?? "-"}</p>
            <p><strong>CNH:</strong> {cliente?.cnh ?? "-"}</p>
            <p>
              <strong>Validade da CNH:</strong>{" "}
              {formatarData(cliente?.validadeCnh)}
            </p>
            <p><strong>Telefone:</strong> {cliente?.telefone ?? "-"}</p>
            <p><strong>E-mail:</strong> {cliente?.email ?? "-"}</p>
            <p><strong>Endereço:</strong> {cliente?.endereco ?? "-"}</p>
          </Card>

          <Card title="Dados do veículo">
            <div className="row">
              <div className="col-md-6">
                <p><strong>Modelo:</strong> {modelo?.nome ?? "-"}</p>
                <p><strong>Placa:</strong> {veiculo?.placa ?? "-"}</p>
                <p><strong>Chassi:</strong> {veiculo?.chassi ?? "-"}</p>
              </div>
              <div className="col-md-6">
                <p><strong>Cor:</strong> {veiculo?.cor ?? "-"}</p>
                <p>
                  <strong>Ano de fabricação:</strong>{" "}
                  {veiculo?.anoFabricacao ?? "-"}
                </p>
                <p>
                  <strong>Quilometragem atual:</strong>{" "}
                  {veiculo?.kmRodado ?? "-"} km
                </p>
              </div>
            </div>
          </Card>

          <Card title="Período da locação">
            <p>
              <strong>Retirada:</strong>{" "}
              {formatarData(locacao.dataRetirada)}
            </p>
            <p>
              <strong>Devolução prevista:</strong>{" "}
              {formatarData(locacao.dataDevolucaoPrevista)}
            </p>
            <p>
              <strong>Devolução real:</strong>{" "}
              {formatarData(locacao.dataDevolucaoReal)}
            </p>
            <p><strong>KM de retirada:</strong> {locacao.kmRetirada}</p>
            <p><strong>KM de devolução:</strong> {locacao.kmDevolucao ?? "-"}</p>
          </Card>

          <Card title="Contrato">
            {contrato ? (
              <>
                <p><strong>Número:</strong> {contrato.numero}</p>
                <p>
                  <strong>Data de emissão:</strong>{" "}
                  {formatarData(contrato.dataEmissao)}
                </p>
                <p><strong>Termos:</strong> {contrato.termos}</p>
              </>
            ) : (
              <p>Nenhum contrato encontrado.</p>
            )}
          </Card>

          <Card title="Vistorias">
            <Table<Vistoria>
              columns={[
                {
                  header: "Tipo",
                  render: (item) => item.tipo === "RETIRADA" ? "Retirada" : "Devolução"
                },
                {
                  header: "Data",
                  render: (item) => formatarData(item.data)
                },
                {
                  header: "Quilometragem",
                  render: (item) => `${item.km.toLocaleString("pt-BR")} km`
                },
                {
                  header: "Combustível",
                  render: (item) => item.nivelCombustivel.replace(/_/g, " ")
                },
                {
                  header: "Observações",
                  render: (item) => item.observacoes || "-"
                }
              ]}
              data={vistorias}
            />
          </Card>

          <Card title="Resumo da locação">

            <p>Status: {locacao.status}</p>

            <div className="row">

              <div className="col-md-4">
                <p>Valor total</p>
                <h4>{moeda(locacao.valorTotal)}</h4>
              </div>

              <div className="col-md-4">
                <p>Total pago</p>
                <h4 className="text-success">
                  {moeda(totalPago)}
                </h4>
              </div>

              <div className="col-md-4">
                <p>{saldo < 0 ? "Crédito" : "Saldo restante"}</p>
                <h4 className={saldo > 0 ? "text-danger" : "text-success"}>
                  {moeda(Math.abs(saldo))}
                </h4>
              </div>

            </div>

          </Card>

          <Card title="Pagamentos registrados">

            <Table<Pagamento>
              columns={[
                {
                  header: "Data",
                  render: (item) =>
                    item.data.split("-").reverse().join("/")
                },
                {
                  header: "Valor",
                  render: (item) => moeda(item.valor)
                },
                {
                  header: "Forma",
                  render: (item) =>
                    formasPagamento.find(
                      (forma) => forma.value === item.forma
                    )?.label ?? item.forma
                },
                {
                  header: "Status",
                  render: (item) => item.status
                }
              ]}
              data={pagamentos}
              onEdit={editarPagamento}
            />

          </Card>

          {locacao.status !== "CANCELADA" && (

            <Card title={
              pagamento.id
                ? "Editar pagamento"
                : "Novo pagamento"
            }>

              <form onSubmit={salvarPagamento}>

                <div className="row">

                  <div className="col-md-6">
                    <Input
                      label="Data"
                      name="data"
                      type="date"
                      value={pagamento.data}
                      onChange={(value) =>
                        setPagamento({
                          ...pagamento,
                          data: value
                        })
                      }
                    />
                  </div>

                  <div className="col-md-6">
                    <Input
                      label="Valor (R$)"
                      name="valor"
                      value={valor}
                      placeholder="Ex.: 150.00"
                      onChange={setValor}
                    />
                  </div>

                </div>

                <Select
                  label="Forma de pagamento"
                  name="forma"
                  value={pagamento.forma}
                  options={formasPagamento}
                  onChange={(value) => {
                    const forma = formasPagamento.find(
                      (item) => item.value === value
                    );

                    if (forma) {
                      setPagamento({
                        ...pagamento,
                        forma: forma.value
                      });
                    }
                  }}
                />

                <Select
                  label="Status"
                  name="status"
                  value={pagamento.status}
                  options={statusPagamento}
                  onChange={(value) => {
                    const status = statusPagamento.find(
                      (item) => item.value === value
                    );

                    if (status) {
                      setPagamento({
                        ...pagamento,
                        status: status.value
                      });
                    }
                  }}
                />

                <div className="d-flex gap-2">

                  <Button
                    label="Salvar pagamento"
                    type="submit"
                    variant="success"
                    disabled={salvando}
                  />

                  <Button
                    label="Limpar"
                    variant="secondary"
                    onClick={() => {
                      setPagamento(pagamentoInicial);
                      setValor("");
                    }}
                  />

                </div>

              </form>

            </Card>

          )}

          <Card title="Nota fiscal">

            {notaFiscal ? (
              <>

                <p>
                  <strong>Número: </strong>
                  {notaFiscal.numero}
                </p>

                <p>
                  <strong>Série: </strong>
                  {notaFiscal.serie}
                </p>

                <p>
                  <strong>Emissão: </strong>
                  {formatarData(notaFiscal.dataEmissao)}
                </p>

                <p>
                  <strong>Valor: </strong>
                  {moeda(notaFiscal.valor)}
                </p>

                <Alert
                  type="success"
                  message="Nota fiscal emitida."
                />

              </>
            ) : locacao.status === "FINALIZADA" ? (

              <Button
                label="Emitir nota fiscal"
                variant="primary"
                onClick={emitirNota}
                disabled={salvando}
              />

            ) : (

              <Alert
                type="warning"
                message="A nota fiscal só pode ser emitida após a finalização da locação."
              />

            )}

          </Card>

        </>
      ) : (
        <p>Locação não encontrada.</p>
      )}

    </main>
  );
}
