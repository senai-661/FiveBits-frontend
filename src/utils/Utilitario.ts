import type { StatusConsulta } from "../dto/ConsultaDTO";

type SeveridadeTag = 'warning' | 'info' | 'success' | 'danger';

const doisDigitos = (n: number) => String(n).padStart(2, '0');

class Utilitario {
    /**
     * Formata uma DATA (sem hora) no padrão DD/MM/AAAA.
     * Usa UTC de propósito: "1990-05-15" vira 15/05/1990 em qualquer fuso
     * (sem isso, no Brasil apareceria 14/05/1990).
     */
    formatarData(data: string | Date): string {
        return new Date(data).toLocaleDateString("pt-BR", { timeZone: "UTC" });
    }

    /** Formata data e hora de uma consulta no horário local do navegador. */
    formatarDataHora(data: string | Date): { data: string; hora: string } {
        const d = new Date(data);
        return {
            data: d.toLocaleDateString('pt-BR'),
            hora: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        };
    }

    /**
     * Converte uma data para o formato do <input type="datetime-local"> ("AAAA-MM-DDTHH:mm")
     * usando a hora LOCAL. Antes era usado toISOString(), que está em UTC e fazia
     * o horário "pular" 3 horas no Brasil.
     */
    paraInputDataHora(data: string | Date | undefined): string {
        if (!data) return '';
        const d = new Date(data);
        if (Number.isNaN(d.getTime())) return '';
        return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}` +
            `T${doisDigitos(d.getHours())}:${doisDigitos(d.getMinutes())}`;
    }

    /**
     * Converte o valor do <input type="datetime-local"> (hora local) para ISO com fuso,
     * que é o formato enviado à API. Retorna '' se o valor for inválido.
     */
    deInputDataHora(valor: string): string {
        if (!valor) return '';
        const d = new Date(valor); // sem "Z" o navegador interpreta como hora local
        return Number.isNaN(d.getTime()) ? '' : d.toISOString();
    }

    /** Valor mínimo do campo de data/hora: agora (não deixa escolher horário passado). */
    agoraParaInput(): string {
        return this.paraInputDataHora(new Date());
    }

    /** Remove acentos e deixa minúsculo: "JOSÉ" -> "jose". Usado nas buscas. */
    normalizarTexto(texto: string | undefined | null): string {
        return (texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    }

    /** true se algum dos campos contém o termo buscado (ignorando acentos e maiúsculas). */
    corresponde(termo: string, ...campos: Array<string | undefined | null>): boolean {
        const busca = this.normalizarTexto(termo);
        if (!busca) return true;
        return campos.some(campo => this.normalizarTexto(campo).includes(busca));
    }

    /** Nome do status para exibir na tela. */
    textoDoStatus(status: StatusConsulta | undefined): string {
        switch (status) {
            case 'Concluido': return 'Concluída';
            case 'Confirmado': return 'Confirmada';
            case 'Cancelado': return 'Cancelada';
            default: return 'Pendente';
        }
    }

    /** Cor da etiqueta (Tag do PrimeReact) de cada status. */
    corDoStatus(status: StatusConsulta | undefined): SeveridadeTag {
        switch (status) {
            case 'Confirmado': return 'info';
            case 'Concluido': return 'success';
            case 'Cancelado': return 'danger';
            default: return 'warning';
        }
    }

    /**
     * Status para os quais uma consulta pode ir, a partir do status atual
     * (mesma regra da procedure sp_atualizar_consulta).
     */
    transicoesPermitidas(atual: StatusConsulta | undefined): StatusConsulta[] {
        switch (atual) {
            case 'Pendente': return ['Pendente', 'Confirmado', 'Cancelado'];
            case 'Confirmado': return ['Confirmado', 'Concluido', 'Cancelado'];
            default: return []; // Concluído e Cancelado não mudam mais
        }
    }

    /** Consulta concluída ou cancelada não pode mais ser editada. */
    consultaEditavel(status: StatusConsulta | undefined): boolean {
        return status === 'Pendente' || status === 'Confirmado';
    }

    // formata o telefone no padrão (XX) X XXXX-XXXX ou (XX) XXXX-XXXX
    formatarTelefone(telefone: string): string {
        const nums = telefone.replace(/\D/g, "").slice(0, 11);

        if (nums.length <= 2) {
            return nums;
        } else if (nums.length <= 6) {
            return nums.replace(/(\d{2})(\d+)/, "($1) $2");
        } else if (nums.length === 11) {
            return nums.replace(/(\d{2})(\d{1})(\d{4})(\d{4})/, "($1) $2 $3-$4");
        } else {
            return nums.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
        }
    }

    formatarCpf(cpf: string): string {
        const nums = cpf.replace(/\D/g, "").slice(0, 11);

        if (nums.length <= 3) return nums;
        if (nums.length <= 6) return nums.replace(/(\d{3})(\d+)/, "$1.$2");
        if (nums.length <= 9) return nums.replace(/(\d{3})(\d{3})(\d+)/, "$1.$2.$3");

        return nums.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
    }

    /**
     * CPF parcialmente escondido para listagens (LGPD): ***.456.789-**.
     * O CPF completo aparece só na tela de detalhes.
     */
    mascararCpf(cpf: string): string {
        const nums = cpf.replace(/\D/g, '');
        if (nums.length !== 11) return '***.***.***-**';
        return `***.${nums.slice(3, 6)}.${nums.slice(6, 9)}-**`;
    }

    formatarCrm(crm: string): string {
        const valor = crm.replace(/[^\dA-Za-z]/g, "").toUpperCase();
        const numeros = valor.replace(/\D/g, "").slice(0, 6);
        const uf = valor.replace(/\d/g, "").slice(0, 2);

        return uf ? `${numeros}/${uf}` : numeros;
    }

    // Formata moeda no valor Real BRL
    formatarParaReal(valor: number): string {
        return new Intl.NumberFormat('pt-br', {
            style: 'currency',
            currency: 'BRL'
        }).format(valor);
    }

    // Remove as informações de hora (para <input type="date">)
    formatarDataParaInput(data: string | Date | undefined): string {
        if (!data) return '';
        if (typeof data === 'string' && /^\d{4}-\d{2}-\d{2}/.test(data)) return data.slice(0, 10);
        const d = new Date(data);
        return Number.isNaN(d.getTime()) ? '' : d.toISOString().split('T')[0];
    }

    /**
     * Valida o CPF pelos dígitos verificadores (mesmo algoritmo usado no back-end).
     * Rejeita CPFs com todos os dígitos iguais, como 111.111.111-11.
     */
    validarCpf(cpf: string): boolean {
        const nums = cpf.replace(/\D/g, '');
        if (nums.length !== 11 || /^(\d)\1{10}$/.test(nums)) return false;

        const digito = (quantidade: number) => {
            let soma = 0;
            for (let i = 0; i < quantidade; i++) {
                soma += Number(nums[i]) * (quantidade + 1 - i);
            }
            const resto = (soma * 10) % 11;
            return resto === 10 ? 0 : resto;
        };

        return digito(9) === Number(nums[9]) && digito(10) === Number(nums[10]);
    }

    /** Data de hoje no formato do <input type="date"> (para o atributo max). */
    hojeParaInput(): string {
        return this.paraInputDataHora(new Date()).slice(0, 10);
    }

    /**
     * Valida a data de nascimento: não pode ser futura nem ter mais de 120 anos.
     * Retorna a mensagem de erro ou null se estiver tudo certo.
     */
    validarDataNascimento(data: string): string | null {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) return 'Informe uma data de nascimento válida.';
        if (data > this.hojeParaInput()) return 'A data de nascimento não pode estar no futuro.';
        const anoMinimo = new Date().getFullYear() - 120;
        if (Number(data.slice(0, 4)) < anoMinimo) return 'Informe uma data de nascimento válida.';
        return null;
    }

    /** Valida o nome: de 3 a 100 caracteres, só letras, espaços, apóstrofo, ponto e hífen. */
    validarNome(nome: string): string | null {
        const valor = nome.trim();
        if (valor.length < 3) return 'O nome deve ter pelo menos 3 caracteres.';
        if (valor.length > 100) return 'O nome deve ter no máximo 100 caracteres.';
        if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' .-]+$/.test(valor)) return 'O nome deve conter apenas letras.';
        return null;
    }

    /** Telefone opcional; se informado, precisa ter 10 ou 11 dígitos (com DDD). */
    validarTelefone(telefone: string | undefined): string | null {
        const nums = (telefone ?? '').replace(/\D/g, '');
        if (nums === '') return null;
        return nums.length === 10 || nums.length === 11 ? null : 'Informe o telefone com DDD (10 ou 11 dígitos).';
    }

    /** Senha: mínimo de 8 caracteres, com pelo menos uma letra e um número. */
    validarSenha(senha: string): string | null {
        if (senha.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
        if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return 'A senha deve conter letras e números.';
        return null;
    }

    /** CRM no formato número/UF: de 4 a 6 dígitos + 2 letras (ex.: 123456/SP). */
    validarCrm(crm: string): string | null {
        return /^\d{4,6}\/[A-Z]{2}$/.test(this.formatarCrm(crm))
            ? null
            : 'CRM inválido. Use o formato número/UF, ex.: 123456/SP.';
    }

    /** Especialidade: de 3 a 100 caracteres. */
    validarEspecialidade(especialidade: string): string | null {
        const valor = especialidade.trim();
        if (valor.length < 3) return 'A especialidade deve ter pelo menos 3 caracteres.';
        if (valor.length > 100) return 'A especialidade deve ter no máximo 100 caracteres.';
        return null;
    }

    /** Valor da consulta: maior que zero e no máximo R$ 9.999,99 (DECIMAL(6,2) no banco). */
    validarValorConsulta(valor: number): string | null {
        if (!Number.isFinite(valor) || valor <= 0) return 'O valor da consulta deve ser maior que zero.';
        if (valor > 9999.99) return 'O valor da consulta deve ser no máximo R$ 9.999,99.';
        return null;
    }

    // Valida um e-mail através de uma expressão regular
    validarEmail(email: string) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }
}

export default new Utilitario();
