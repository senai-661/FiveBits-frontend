import { describe, expect, it } from "vitest";
import Utilitario from "./Utilitario";

describe("datas", () => {
    it("formatarData usa UTC (não volta um dia no Brasil)", () => {
        expect(Utilitario.formatarData("1990-05-15")).toBe("15/05/1990");
    });

    it("paraInputDataHora e deInputDataHora fazem a volta completa em hora local", () => {
        const iso = Utilitario.deInputDataHora("2030-01-02T14:30");
        expect(iso).toMatch(/Z$/);
        expect(Utilitario.paraInputDataHora(iso)).toBe("2030-01-02T14:30");
    });

    it("valores vazios ou inválidos viram ''", () => {
        expect(Utilitario.paraInputDataHora(undefined)).toBe("");
        expect(Utilitario.paraInputDataHora("abc")).toBe("");
        expect(Utilitario.deInputDataHora("")).toBe("");
        expect(Utilitario.deInputDataHora("abc")).toBe("");
    });

    it("formatarDataParaInput corta a hora", () => {
        expect(Utilitario.formatarDataParaInput("1990-05-15T00:00:00.000Z")).toBe("1990-05-15");
        expect(Utilitario.formatarDataParaInput(undefined)).toBe("");
    });

    it("validarDataNascimento", () => {
        expect(Utilitario.validarDataNascimento("1990-05-15")).toBeNull();
        expect(Utilitario.validarDataNascimento("2999-01-01")).toBe("A data de nascimento não pode estar no futuro.");
        expect(Utilitario.validarDataNascimento("1800-01-01")).toBe("Informe uma data de nascimento válida.");
        expect(Utilitario.validarDataNascimento("15/05/1990")).toBe("Informe uma data de nascimento válida.");
    });
});

describe("status da consulta", () => {
    it("transições iguais às da procedure", () => {
        expect(Utilitario.transicoesPermitidas("Pendente")).toEqual(["Pendente", "Confirmado", "Cancelado"]);
        expect(Utilitario.transicoesPermitidas("Confirmado")).toEqual(["Confirmado", "Concluido", "Cancelado"]);
        expect(Utilitario.transicoesPermitidas("Concluido")).toEqual([]);
        expect(Utilitario.transicoesPermitidas("Cancelado")).toEqual([]);
    });

    it("só Pendente e Confirmado são editáveis", () => {
        expect(Utilitario.consultaEditavel("Pendente")).toBe(true);
        expect(Utilitario.consultaEditavel("Confirmado")).toBe(true);
        expect(Utilitario.consultaEditavel("Concluido")).toBe(false);
        expect(Utilitario.consultaEditavel("Cancelado")).toBe(false);
    });

    it("texto e cor de cada status", () => {
        expect(Utilitario.textoDoStatus("Concluido")).toBe("Concluída");
        expect(Utilitario.textoDoStatus(undefined)).toBe("Pendente");
        expect(Utilitario.corDoStatus("Cancelado")).toBe("danger");
        expect(Utilitario.corDoStatus("Pendente")).toBe("warning");
    });
});

describe("busca", () => {
    it("ignora acentos e maiúsculas", () => {
        expect(Utilitario.normalizarTexto("  JOSÉ  ")).toBe("jose");
        expect(Utilitario.corresponde("jose", "Dr. José Lima")).toBe(true);
        expect(Utilitario.corresponde("maria", "José", null, undefined)).toBe(false);
        expect(Utilitario.corresponde("", "qualquer")).toBe(true);
    });
});

describe("formatação", () => {
    it("telefone com 10 e 11 dígitos", () => {
        expect(Utilitario.formatarTelefone("16991234567")).toBe("(16) 9 9123-4567");
        expect(Utilitario.formatarTelefone("1633224455")).toBe("(16) 3322-4455");
        expect(Utilitario.formatarTelefone("16")).toBe("16");
    });

    it("CPF formatado e mascarado", () => {
        expect(Utilitario.formatarCpf("52998224725")).toBe("529.982.247-25");
        expect(Utilitario.formatarCpf("5299")).toBe("529.9");
        expect(Utilitario.mascararCpf("529.982.247-25")).toBe("***.982.247-**");
        expect(Utilitario.mascararCpf("123")).toBe("***.***.***-**");
    });

    it("CRM no formato número/UF", () => {
        expect(Utilitario.formatarCrm("123456 sp")).toBe("123456/SP");
        expect(Utilitario.formatarCrm("1234")).toBe("1234");
    });

    it("valor em reais", () => {
        expect(Utilitario.formatarParaReal(300.5).replace(/\s/g, " ")).toBe("R$ 300,50");
    });
});

describe("validações (mesmas regras do back-end)", () => {
    it("CPF pelos dígitos verificadores", () => {
        expect(Utilitario.validarCpf("529.982.247-25")).toBe(true);
        expect(Utilitario.validarCpf("52998224724")).toBe(false);
        expect(Utilitario.validarCpf("111.111.111-11")).toBe(false);
        expect(Utilitario.validarCpf("123")).toBe(false);
    });

    it("nome", () => {
        expect(Utilitario.validarNome("Ana D'Ávila-Souza")).toBeNull();
        expect(Utilitario.validarNome("Jo")).toBe("O nome deve ter pelo menos 3 caracteres.");
        expect(Utilitario.validarNome("Maria 2")).toBe("O nome deve conter apenas letras.");
        expect(Utilitario.validarNome("a".repeat(101))).toBe("O nome deve ter no máximo 100 caracteres.");
    });

    it("telefone opcional", () => {
        expect(Utilitario.validarTelefone(undefined)).toBeNull();
        expect(Utilitario.validarTelefone("(16) 3322-4455")).toBeNull();
        expect(Utilitario.validarTelefone("1234")).toBe("Informe o telefone com DDD (10 ou 11 dígitos).");
    });

    it("senha", () => {
        expect(Utilitario.validarSenha("abc12345")).toBeNull();
        expect(Utilitario.validarSenha("a1")).toBe("A senha deve ter pelo menos 8 caracteres.");
        expect(Utilitario.validarSenha("abcdefgh")).toBe("A senha deve conter letras e números.");
    });

    it("CRM, especialidade e valor", () => {
        expect(Utilitario.validarCrm("123456/sp")).toBeNull();
        expect(Utilitario.validarCrm("12/SP")).not.toBeNull();
        expect(Utilitario.validarEspecialidade(" ab ")).toBe("A especialidade deve ter pelo menos 3 caracteres.");
        expect(Utilitario.validarValorConsulta(300)).toBeNull();
        expect(Utilitario.validarValorConsulta(0)).toBe("O valor da consulta deve ser maior que zero.");
        expect(Utilitario.validarValorConsulta(10000)).toBe("O valor da consulta deve ser no máximo R$ 9.999,99.");
    });

    it("e-mail", () => {
        expect(Utilitario.validarEmail("ana@email.com")).toBe(true);
        expect(Utilitario.validarEmail("ana@email")).toBe(false);
    });
});
