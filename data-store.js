(() => {
    const storageKey = "loteamento-demo-data";
    const scriptUrl = document.currentScript.src;
    let database;

    const ready = fetch(new URL("data.json", scriptUrl))
        .then(response => {
            if (!response.ok) {
                throw new Error(`Não foi possível carregar os dados de demonstração (${response.status}).`);
            }
            return response.json();
        })
        .then(seed => {
            const saved = localStorage.getItem(storageKey);
            database = saved ? JSON.parse(saved) : seed;
            if (!saved) persist();
        });

    function persist() {
        localStorage.setItem(storageKey, JSON.stringify(database));
    }

    function nextId(records, key) {
        return String(records.reduce((max, record) => Math.max(max, Number(record[key]) || 0), 0) + 1);
    }

    function requireRecord(records, key, id, label) {
        const record = records.find(item => String(item[key]) === String(id));
        if (!record) throw new Error(`${label} não encontrado.`);
        return record;
    }

    function ensureUniqueEmail(email, ignoredId) {
        const normalized = email.trim().toLowerCase();
        const exists = database.users.some(user => user.email.toLowerCase() === normalized)
            || database.brokers.some(broker => broker.user.toLowerCase() === normalized && String(broker.id) !== String(ignoredId));
        if (exists) throw new Error("Já existe uma conta com este e-mail.");
    }

    window.AppData = {
        ready,
        authenticate(email, password) {
            const normalized = email.trim().toLowerCase();
            const admin = database.users.find(user => user.email.toLowerCase() === normalized && user.password === password);
            if (admin) return { id: admin.id, tipo: admin.tipo, email: admin.email };

            const broker = database.brokers.find(item => item.user.toLowerCase() === normalized && item.password === password && String(item.status) === "1");
            if (broker) return { id: broker.id, tipo: broker.tipo || "2", email: broker.user };
            return null;
        },
        getBrokers() {
            return database.brokers;
        },
        createBroker(broker) {
            ensureUniqueEmail(broker.user, null);
            broker.id = nextId(database.brokers, "id");
            broker.tipo = "2";
            broker.status = "1";
            database.brokers.push(broker);
            persist();
            return broker;
        },
        getBroker(id) {
            return requireRecord(database.brokers, "id", id, "Corretor");
        },
        updateBroker(id, changes) {
            const broker = this.getBroker(id);
            Object.assign(broker, changes);
            persist();
            return broker;
        },
        deleteBroker(id) {
            database.brokers = database.brokers.filter(item => String(item.id) !== String(id));
            persist();
        },
        getClients(tipo, id) {
            const clients = database.clients;
            return String(tipo) === "1"
                ? clients
                : clients.filter(client => String(client.id_corretor) === String(id));
        },
        getClient(id) {
            return requireRecord(database.clients, "id_cliente", id, "Cliente");
        },
        createClient(client) {
            client.id_cliente = nextId(database.clients, "id_cliente");
            database.clients.push(client);
            persist();
            return client;
        },
        updateClient(id, changes) {
            const client = this.getClient(id);
            Object.assign(client, changes);
            persist();
            return client;
        },
        deleteClient(id) {
            database.clients = database.clients.filter(item => String(item.id_cliente) !== String(id));
            persist();
        },
        getLots() {
            return database.lots;
        },
        getLot(id) {
            return requireRecord(database.lots, "id_lote", id, "Lote");
        },
        updateLot(id, changes) {
            const lot = this.getLot(id);
            Object.assign(lot, changes);
            persist();
            return lot;
        }
    };
})();
