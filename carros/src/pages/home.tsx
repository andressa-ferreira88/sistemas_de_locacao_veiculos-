
import { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Select } from "../components/Select";
import { TextArea } from "../components/TextArea";

export function Home() {
  const [nome, setNome] = useState("");
  const [marca, setMarca] = useState("");
  const [observacoes, setObservacoes] = useState("");

  function limparFormulario() {
    setNome("");
    setMarca("");
    setObservacoes("");
  }

  return (
    <main className="container py-5">
      <h1>Sistema de Locação de Veículos</h1>

      <p className="text-secondary">
        Teste dos componentes reutilizáveis
      </p>

      <hr />

      <div className="col-md-6">
        <Input
          label="Nome"
          name="nome"
          value={nome}
          onChange={setNome}
          placeholder="Digite o nome"
        />

        <Select
          label="Marca"
          name="marca"
          value={marca}
          onChange={setMarca}
          options={[
            { value: "1", label: "Volkswagen" },
            { value: "2", label: "Fiat" },
            { value: "3", label: "Toyota" }
          ]}
        />

        <TextArea
          label="Observações"
          name="observacoes"
          value={observacoes}
          onChange={setObservacoes}
        />

        <div className="d-flex gap-2">
          <Button
            label="Salvar"
            variant="success"
            onClick={() => window.alert("Teste realizado!")}
          />

          <Button
            label="Limpar"
            variant="secondary"
            onClick={limparFormulario}
          />
        </div>
      </div>
    </main>
  );
}
