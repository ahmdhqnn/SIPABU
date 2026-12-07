<?php

namespace Tests;

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use LogicException;

abstract class TestCase extends BaseTestCase
{
    public function createApplication(): Application
    {
        $app = parent::createApplication();
        $connection = $app['db']->connection();
        $database = $connection->getDatabaseName();
        $memory = $connection->getDriverName() === 'sqlite' && $database === ':memory:';
        $namedTestDatabase = in_array($connection->getDriverName(), ['mysql', 'pgsql'], true)
            && is_string($database) && (str_starts_with($database, 'sipabu_test_') || $database === 'sipabu_codex_tests');

        if (! $app->environment('testing') || (! $memory && ! $namedTestDatabase)) {
            throw new LogicException('Pengujian ditolak: gunakan SQLite :memory: atau basis data terpisah bernama sipabu_test_* / sipabu_codex_tests.');
        }

        return $app;
    }
}
