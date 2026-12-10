
import { RowDataPacket } from "mysql2";

export interface IPessoa extends RowDataPacket {
    id_pessoa?: number;
    nome?: string;
    tipo?: string;
    url_foto_perfil?: string | null;
    avatar_padrao?: string | null;
}

export class Pessoa {
    private _id_pessoa?: number;
    private _nome: string = '';
    private _tipo?: string;
    private _url_foto_perfil?: string | null;
    private _avatar_padrao?: string | null;

    constructor(
        nome: string,
        tipo?: string,
        id_pessoa?: number,
        url_foto_perfil?: string | null,
        avatar_padrao?: string | null
    ) {
        this.Nome = nome;
        this._tipo = tipo;
        this._id_pessoa = id_pessoa;
        this._url_foto_perfil = url_foto_perfil;
        this._avatar_padrao = avatar_padrao;
    }

    public get Id(): number | undefined {
        return this._id_pessoa;
    }

    public get Nome(): string {
        return this._nome;
    }

    public get Tipo(): string | undefined {
        return this._tipo;
    }

    public get UrlFotoPerfil(): string | null | undefined {
        return this._url_foto_perfil;
    }

    public get AvatarPadrao(): string | null | undefined {
        return this._avatar_padrao;
    }

    public set Nome(value: string) {
        this._validarNome(value);
        this._nome = value;
    }

    public static criar(nome: string, tipo: string): Pessoa {
        return new Pessoa(nome, tipo);
    }

    public static editar(nome: string, id_pessoa: number): Pessoa {
        return new Pessoa(nome, undefined, id_pessoa);
    }

    private _validarNome(value: string): void {
        if (!value || value.trim().length < 3) {
            throw new Error('Nome deve ter pelo menos 3 caracteres');
        }

        if (value.trim().length > 45) {
            throw new Error('Nome deve ter no máximo 45 caracteres');
        }
    }
}
