
import { Card } from "../components/Card";

export function Home() {
  return (
    <main className="container py-5">
      <h1>Sistema de Locação de Veículos</h1>

      <p className="text-secondary">
        Bem-vindo ao sistema de gerenciamento da locadora.
      </p>

      <hr />

      <div className="row">
        <div className="col-md-4">
          <Card title="Frota">
            <p>
              Gerenciamento de marcas, categorias,
              modelos, veículos e manutenções.
            </p>
          </Card>
        </div>

        <div className="col-md-4">
          <Card title="Clientes">
            <p>
              Cadastro e gerenciamento dos dados
              pessoais e de habilitação dos clientes.
            </p>
          </Card>
        </div>

        <div className="col-md-4">
          <Card title="Locações">
            <p>
              Controle de locações, contratos,
              vistorias, pagamentos e devoluções.
            </p>
          </Card>
        </div>
      </div>
    </main>
  );
}
