import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";

import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";

import {
  locacaoInicial,
  calcularDiarias,
  calcularValorLocacao
} from "../../models/Locacao";

import {
  vistoriaInicial,
  niveisCombustivel
} from "../../models/Vistoria";

import { clienteService } from "../../services/clienteService";
import { modeloService } from "../../services/modeloService";
import { categoriaService } from "../../services/categoriaService";
import { locacaoService } from "../../services/locacaoService";

export function LocacaoForm() {
  const navigate = useNavigate();

  const [locacao, setLocacao] = useState(locacaoInicial);
  const [vistoria, setVistoria] = useState(vistoriaInicial);

  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [falha, setFalha] = useState(false);

  useEffect(() => {
    Promise.all([
      clienteService.listar(),
      locacaoService.listarDisponiveis(),
      modeloService.listar(),
      categoriaService.listar()
    ])
      .then(([c, v, m, cat]) => {
        setClientes(c);
        setVeiculos(v);
        setModelos(m);
        setCategorias(cat);
      })
      .catch(() => {
        setErro("Erro ao carregar os dados.");
        setFalha(true);
      })
      .finally(() => setCarregando(false));
  }, []);

  const veiculo = veiculos.find(
    (item) => item.id === locacao.veiculoId
  );

  const modelo = modelos.find(
    (item) => item.id === veiculo?.modeloId
  );

  const categoria = categorias.find(
    (item) => item.id === modelo?.categoriaId
  );

  const diaria = categoria?.valorLocacao ?? 0;

  const diarias = calcularDiarias(
    locacao.dataRetirada,
    locacao.dataDevolucaoPrevista
  );

  const total = calcularValorLocacao(
    locacao.dataRetirada,
    locacao.dataDevolucaoPrevista,
    diaria
  );

  function selecionarVeiculo(id: string) {
    const selecionado = veiculos.find(
      (item) => item.id === id
    );

    setLocacao({
      ...locacao,
      veiculoId: id
    });

    setVistoria({
      ...vistoria,
      km: selecionado?.kmRodado ?? 0
    });
  }

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (salvando || carregando || falha) return;

    setErro("");
    setSalvando(true);

    try {
      await locacaoService.criar(locacao, vistoria);
      navigate("/locacoes");
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao registrar a locação."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">
      <Card title="Nova locação">

        {erro && <Alert type="danger" message={erro} />}

        {carregando ? (
          <p>Carregando...</p>
        ) : falha ? (
          <Button
            label="Voltar"
            onClick={() => navigate("/locacoes")}
          />
        ) : (
          <form onSubmit={salvar}>

            <Select
              label="Cliente"
              name="clienteId"
              value={locacao.clienteId}
              options={clientes.map((item) => ({
                value: item.id ?? "",
                label: item.nome
              }))}
              onChange={(value) =>
                setLocacao({ ...locacao, clienteId: value })
              }
            />

            <Select
              label="Veículo disponível"
              name="veiculoId"
              value={locacao.veiculoId}
              options={veiculos.map((item) => ({
                value: item.id ?? "",
                label: `${item.placa} - ${
                  modelos.find(
                    (m) => m.id === item.modeloId
                  )?.nome ?? ""
                }`
              }))}
              onChange={selecionarVeiculo}
            />

            <div className="row">
              <div className="col-md-6">
                <Input
                  label="Data da retirada"
                  name="dataRetirada"
                  type="datetime-local"
                  value={locacao.dataRetirada}
                  onChange={(value) =>
                    setLocacao({
                      ...locacao,
                      dataRetirada: value
                    })
                  }
                />
              </div>

              <div className="col-md-6">
                <Input
                  label="Devolução prevista"
                  name="dataDevolucaoPrevista"
                  type="datetime-local"
                  value={locacao.dataDevolucaoPrevista}
                  onChange={(value) =>
                    setLocacao({
                      ...locacao,
                      dataDevolucaoPrevista: value
                    })
                  }
                />
              </div>
            </div>

            <Card title="Vistoria de retirada">

              <Input
                label="Quilometragem"
                name="km"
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
                label="Combustível"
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

            </Card>

            <Card title="Resumo da locação">
              <p>Categoria: {categoria?.nome ?? "-"}</p>
              <p>Diária: R$ {diaria.toFixed(2)}</p>
              <p>Quantidade de diárias: {diarias}</p>

              <h4 className="text-success">
                Total: R$ {total.toFixed(2)}
              </h4>
            </Card>

            <div className="d-flex gap-2">
              <Button
                label={salvando ? "Registrando..." : "Registrar locação"}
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
        )}

      </Card>
    </main>
  );
}
