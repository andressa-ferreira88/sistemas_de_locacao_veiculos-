
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import type { Modelo } from "../../models/Modelo";
import { modeloInicial } from "../../models/Modelo";

import { marcaService } from "../../services/marcaService";
import { categoriaService } from "../../services/categoriaService";
import { modeloService } from "../../services/modeloService";

export function ModeloForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [modelo, setModelo] =
    useState<Modelo>(modeloInicial);

  const [marcas, setMarcas] = useState<Marca[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    Promise.all([
      marcaService.listar(),
      categoriaService.listar(),
      id ? modeloService.buscarPorId(id) : Promise.resolve(modeloInicial)
    ])
      .then(([listaMarcas, listaCategorias, dadosModelo]) => {
        setMarcas(listaMarcas);
        setCategorias(listaCategorias);
        setModelo(dadosModelo);
      })
      .catch(() => {
        setErro("Erro ao carregar os dados do formulário.");
      })
      .finally(() => setCarregando(false));
  }, [id]);

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (salvando) return;
    setErro("");

    if (
      !modelo.nome.trim() ||
      !modelo.marcaId ||
      !modelo.categoriaId
    ) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (!Number.isInteger(modelo.ano) || modelo.ano <= 0) {
      setErro("Informe um ano válido.");
      return;
    }

    setSalvando(true);

    try {
      const dados: Modelo = {
        ...modelo,
        nome: modelo.nome.trim()
      };

      if (id) {
        await modeloService.atualizar(id, dados);
      } else {
        await modeloService.criar(dados);
      }

      navigate("/modelos");

    } catch {
      setErro("Não foi possível salvar o modelo.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">
      <Card title={id ? "Editar modelo" : "Cadastrar modelo"}>

        {erro && <Alert type="danger" message={erro} />}

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <form onSubmit={salvar}>

            <Input
              label="Nome do modelo"
              name="nome"
              value={modelo.nome}
              placeholder="Ex.: Corolla"
              onChange={(value) =>
                setModelo({ ...modelo, nome: value })
              }
            />

            <Input
              label="Ano"
              name="ano"
              type="number"
              value={modelo.ano || ""}
              onChange={(value) =>
                setModelo({ ...modelo, ano: Number(value) })
              }
            />

            <Select
              label="Marca"
              name="marcaId"
              value={modelo.marcaId}
              options={marcas.map((marca) => ({
                value: marca.id ?? "",
                label: marca.nome
              }))}
              onChange={(value) =>
                setModelo({ ...modelo, marcaId: value })
              }
            />

            <Select
              label="Categoria"
              name="categoriaId"
              value={modelo.categoriaId}
              options={categorias.map((categoria) => ({
                value: categoria.id ?? "",
                label: categoria.nome
              }))}
              onChange={(value) =>
                setModelo({ ...modelo, categoriaId: value })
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
                onClick={() => navigate("/modelos")}
              />

            </div>

          </form>
        )}

      </Card>
    </main>
  );
}
