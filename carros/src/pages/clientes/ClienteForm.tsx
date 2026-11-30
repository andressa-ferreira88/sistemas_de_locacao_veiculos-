
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Card } from "../../components/Card";

import type { Cliente } from "../../models/Cliente";
import { clienteInicial } from "../../models/Cliente";

import { clienteService } from "../../services/clienteService";

export function ClienteForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [cliente, setCliente] =
    useState<Cliente>(clienteInicial);

  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(Boolean(id));
  const [salvando, setSalvando] = useState(false);
  const [falhaCarregamento, setFalhaCarregamento] =
    useState(false);

  useEffect(() => {
    let ativo = true;

    if (id) {
      clienteService.buscarPorId(id)
        .then((dados) => {
          if (ativo) setCliente(dados);
        })
        .catch(() => {
          if (!ativo) return;

          setErro("Erro ao carregar o cliente.");
          setFalhaCarregamento(true);
        })
        .finally(() => {
          if (ativo) setCarregando(false);
        });
    }

    return () => {
      ativo = false;
    };
  }, [id]);

  function atualizarCampo(
    campo: keyof Cliente,
    valor: string
  ) {
    setCliente((anterior) => ({
      ...anterior,
      [campo]: valor
    }));
  }

  async function salvar(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (salvando || carregando || falhaCarregamento) {
      return;
    }

    setErro("");

    if (
      !cliente.nome.trim() ||
      !cliente.cpf.trim() ||
      !cliente.cnh.trim() ||
      !cliente.validadeCnh ||
      !cliente.telefone.trim() ||
      !cliente.email.trim() ||
      !cliente.endereco.trim()
    ) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    const dados: Cliente = {
      ...cliente,
      nome: cliente.nome.trim(),
      cpf: cliente.cpf.trim(),
      cnh: cliente.cnh.trim(),
      telefone: cliente.telefone.trim(),
      email: cliente.email.trim().toLowerCase(),
      endereco: cliente.endereco.trim()
    };

    setSalvando(true);

    try {
      if (id) {
        await clienteService.atualizar(id, dados);
      } else {
        await clienteService.criar(dados);
      }

      navigate("/clientes");

    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar o cliente."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <main className="container py-4">

      <Card
        title={id ? "Editar cliente" : "Cadastrar cliente"}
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
            onClick={() => navigate("/clientes")}
          />
        ) : (
          <form onSubmit={salvar}>

            <Input
              label="Nome completo"
              name="nome"
              value={cliente.nome}
              placeholder="Digite o nome completo"
              onChange={(value) =>
                atualizarCampo("nome", value)
              }
            />

            <div className="row">

              <div className="col-md-6">
                <Input
                  label="CPF"
                  name="cpf"
                  value={cliente.cpf}
                  placeholder="000.000.000-00"
                  onChange={(value) =>
                    atualizarCampo("cpf", value)
                  }
                />
              </div>

              <div className="col-md-6">
                <Input
                  label="CNH"
                  name="cnh"
                  value={cliente.cnh}
                  placeholder="Digite o número da CNH"
                  onChange={(value) =>
                    atualizarCampo("cnh", value)
                  }
                />
              </div>

            </div>

            <div className="row">

              <div className="col-md-6">
                <Input
                  label="Validade da CNH"
                  name="validadeCnh"
                  type="date"
                  value={cliente.validadeCnh}
                  onChange={(value) =>
                    atualizarCampo("validadeCnh", value)
                  }
                />
              </div>

              <div className="col-md-6">
                <Input
                  label="Telefone"
                  name="telefone"
                  type="tel"
                  value={cliente.telefone}
                  placeholder="(62) 99999-9999"
                  onChange={(value) =>
                    atualizarCampo("telefone", value)
                  }
                />
              </div>

            </div>

            <Input
              label="E-mail"
              name="email"
              type="email"
              value={cliente.email}
              placeholder="cliente@email.com"
              onChange={(value) =>
                atualizarCampo("email", value)
              }
            />

            <Input
              label="Endereço"
              name="endereco"
              value={cliente.endereco}
              placeholder="Rua, número, bairro e cidade"
              onChange={(value) =>
                atualizarCampo("endereco", value)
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
                onClick={() => navigate("/clientes")}
              />

            </div>

          </form>
        )}

      </Card>

    </main>
  );
}
