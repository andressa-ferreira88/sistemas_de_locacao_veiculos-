
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import { marcaInicial } from "../../models/Marca";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../services/marcaService";

export function MarcaForm() {
  const [marca, setMarca] = useState<Marca>(marcaInicial);
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(Boolean(idInicial()));
  const [salvando, setSalvando] = useState(false);

  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  function idInicial() {
    return window.location.pathname.includes("/editar/");
  }

  useEffect(() => {
    if (id) {
      marcaService.buscarPorId(id)
        .then(setMarca)
        .catch(() => {
          setErro("Erro ao carregar a marca.");
        })
        .finally(() => setCarregando(false));
    }
  }, [id]);

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");

    if (!marca.nome.trim()) {
      setErro("Informe o nome da marca.");
      return;
    }

    setSalvando(true);

    try {
      const dados = {
        ...marca,
        nome: marca.nome.trim()
      };

      if (id) {
        await marcaService.atualizar(id, dados);
      } else {
        await marcaService.criar(dados);
      }

      navigate("/marcas");

    } catch {
      setErro("Não foi possível salvar a marca.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">
      <Card title={id ? "Editar marca" : "Cadastrar marca"}>

        {erro && (
          <Alert type="danger" message={erro} />
        )}

        {carregando ? (
          <p>Carregando...</p>
        ) : (
          <form onSubmit={salvar}>

            <Input
              label="Nome da marca"
              name="nome"
              value={marca.nome}
              onChange={(value) =>
                setMarca({ ...marca, nome: value })
              }
              placeholder="Ex.: Toyota"
            />

            <div className="d-flex gap-2">
              <Button
                label="Salvar"
                type="submit"
                variant="success"
                disabled={salvando}
              />

              <Button
                label="Cancelar"
                variant="secondary"
                onClick={() => navigate("/marcas")}
              />
            </div>

          </form>
        )}
      </Card>
    </main>
  );
}
