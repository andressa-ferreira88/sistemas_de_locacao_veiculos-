
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Veiculo } from "../../models/Veiculo";
import { veiculoInicial } from "../../models/Veiculo";

import { modeloService } from "../../services/modeloService";
import { marcaService } from "../../services/marcaService";
import { veiculoService } from "../../services/veiculoService";

export function VeiculoForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [veiculo, setVeiculo] =
    useState<Veiculo>(veiculoInicial);

  const [modelos, setModelos] = useState<Modelo[]>([]);
  const [marcas, setMarcas] = useState<Marca[]>([]);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [falhaCarregamento, setFalhaCarregamento] =
    useState(false);

  useEffect(() => {
    let ativo = true;

    Promise.all([
      modeloService.listar(),
      marcaService.listar(),
      id
        ? veiculoService.buscarPorId(id)
        : Promise.resolve(veiculoInicial)
    ])
      .then(([listaModelos, listaMarcas, dadosVeiculo]) => {
        if (!ativo) return;

        setModelos(listaModelos);
        setMarcas(listaMarcas);
        setVeiculo(dadosVeiculo);
      })
      .catch(() => {
        if (!ativo) return;

        setErro("Erro ao carregar os dados.");
        setFalhaCarregamento(true);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
    };
  }, [id]);

  function buscarNomeMarca(marcaId: string): string {
    return marcas.find(
      (marca) => marca.id === marcaId
    )?.nome ?? "";
  }

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (salvando || carregando || falhaCarregamento) {
      return;
    }

    setErro("");

    if (
      !veiculo.placa.trim() ||
      !veiculo.chassi.trim() ||
      !veiculo.cor.trim()
    ) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    if (
      !Number.isInteger(veiculo.anoFabricacao) ||
      veiculo.anoFabricacao <= 0
    ) {
      setErro("Informe um ano de fabricação válido.");
      return;
    }

    if (
      !Number.isInteger(veiculo.kmRodado) ||
      veiculo.kmRodado < 0
    ) {
      setErro("Informe uma quilometragem válida.");
      return;
    }

    if (!modelos.some(
      (modelo) => modelo.id === veiculo.modeloId
    )) {
      setErro("Selecione um modelo válido.");
      return;
    }

    const dados: Veiculo = {
      ...veiculo,
      placa: veiculo.placa.trim().toUpperCase(),
      chassi: veiculo.chassi.trim().toUpperCase(),
      cor: veiculo.cor.trim()
    };

    setSalvando(true);

    try {
      if (id) {
        await veiculoService.atualizar(id, dados);
      } else {
        await veiculoService.criar(dados);
      }

      navigate("/veiculos");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar o veículo."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">

      <Card
        title={id ? "Editar veículo" : "Cadastrar veículo"}
      >

        {erro && (
          <Alert type="danger" message={erro} />
        )}

        {carregando ? (
          <p>Carregando...</p>
        ) : falhaCarregamento ? (
          <Button
            label="Voltar"
            variant="secondary"
            onClick={() => navigate("/veiculos")}
          />
        ) : (
          <form onSubmit={salvar}>

            <Select
              label="Modelo"
              name="modeloId"
              value={veiculo.modeloId}
              options={modelos.map((modelo) => ({
                value: modelo.id ?? "",
                label: `${buscarNomeMarca(modelo.marcaId)} ${modelo.nome} - ${modelo.ano}`
              }))}
              onChange={(value) =>
                setVeiculo({
                  ...veiculo,
                  modeloId: value
                })
              }
            />

            <div className="row">

              <div className="col-md-6">
                <Input
                  label="Placa"
                  name="placa"
                  value={veiculo.placa}
                  placeholder="Ex.: ABC1D23"
                  onChange={(value) =>
                    setVeiculo({
                      ...veiculo,
                      placa: value.toUpperCase()
                    })
                  }
                />
              </div>

              <div className="col-md-6">
                <Input
                  label="Chassi"
                  name="chassi"
                  value={veiculo.chassi}
                  placeholder="Digite o chassi"
                  onChange={(value) =>
                    setVeiculo({
                      ...veiculo,
                      chassi: value.toUpperCase()
                    })
                  }
                />
              </div>

            </div>

            <div className="row">

              <div className="col-md-6">
                <Input
                  label="Ano de fabricação"
                  name="anoFabricacao"
                  type="number"
                  value={veiculo.anoFabricacao || ""}
                  onChange={(value) =>
                    setVeiculo({
                      ...veiculo,
                      anoFabricacao: Number(value)
                    })
                  }
                />
              </div>

              <div className="col-md-6">
                <Input
                  label="Cor"
                  name="cor"
                  value={veiculo.cor}
                  placeholder="Ex.: Prata"
                  onChange={(value) =>
                    setVeiculo({
                      ...veiculo,
                      cor: value
                    })
                  }
                />
              </div>

            </div>

            <Input
              label="Quilometragem"
              name="kmRodado"
              type="number"
              value={veiculo.kmRodado}
              onChange={(value) =>
                setVeiculo({
                  ...veiculo,
                  kmRodado: Number(value)
                })
              }
            />

            <div className="d-flex gap-2">

              <Button
                label="Salvar"
                variant="success"
                type="submit"
                disabled={salvando}
              />

              <Button
                label="Cancelar"
                variant="secondary"
                onClick={() => navigate("/veiculos")}
              />

            </div>

          </form>
        )}

      </Card>

    </main>
  );
}
