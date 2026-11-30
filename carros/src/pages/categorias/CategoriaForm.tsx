
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import { categoriaInicial } from "../../models/Categoria";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../services/categoriaService";

export function CategoriaForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [categoria, setCategoria] =
    useState<Categoria>(categoriaInicial);

  const [valor, setValor] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(Boolean(id));
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (id) {
      categoriaService.buscarPorId(id)
        .then((dados) => {
          setCategoria(dados);
          setValor(String(dados.valorLocacao));
        })
        .catch(() => {
          setErro("Erro ao carregar a categoria.");
        })
        .finally(() => setCarregando(false));
    }
  }, [id]);

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");

    if (!categoria.nome.trim()) {
      setErro("Informe o nome da categoria.");
      return;
    }

    const valorNumerico = Number(valor);

    if (
      !valor.trim() ||
      !Number.isFinite(valorNumerico) ||
      valorNumerico <= 0
    ) {
      setErro("Informe um valor de diária maior que zero.");
      return;
    }

    const dados: Categoria = {
      ...categoria,
      nome: categoria.nome.trim(),
      valorLocacao: valorNumerico
    };

    setSalvando(true);

    try {
      if (id) {
        await categoriaService.atualizar(id, dados);
      } else {
        await categoriaService.criar(dados);
      }

      navigate("/categorias");

    } catch {
      setErro("Não foi possível salvar a categoria.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">

      <Card
        title={id ? "Editar categoria" : "Cadastrar categoria"}
      >

        {erro && (
          <Alert type="danger" message={erro} />
        )}

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <form onSubmit={salvar}>

            <Input
              label="Nome da categoria"
              name="nome"
              value={categoria.nome}
              onChange={(value) =>
                setCategoria({ ...categoria, nome: value })
              }
              placeholder="Ex.: SUV"
            />

            <Input
              label="Valor da diária (R$)"
              name="valorLocacao"
              type="text"
              value={valor}
              onChange={(value) =>
                setValor(value.replace(",", "."))
              }
              placeholder="Ex.: 150.50"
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
                onClick={() => navigate("/categorias")}
              />

            </div>

          </form>
        )}

      </Card>

    </main>
  );
}
