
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
    if (!id) return;

    Promise.all([
      locacaoService.buscarPorId(id),
      pagamentoService.listarPorLocacao(id),
      notaFiscalService.buscarPorLocacao(id)
    ])
      .then(([l, p, n]) => {
        setLocacao(l);
        setPagamentos(p);
        setNotaFiscal(n);
      })
      .catch(() => {
        setErro("Erro ao carregar os dados.");
      })
      .finally(() => setCarregando(false));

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
                  {new Date(
                    notaFiscal.dataEmissao
                  ).toLocaleDateString("pt-BR")}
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
